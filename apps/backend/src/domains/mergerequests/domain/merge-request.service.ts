import {
    NotFoundError,
    ValidationError,
    ForbiddenError,
} from '@/errors/AppError.js'
import * as mrRepo from '../data-access/merge-request.repository.js'
import * as branchRepo from '@/domains/branches/data-access/branch.repository.js'
import * as lockService from '@/domains/locks/domain/lock.service.js'
import * as auditLogRepo from '@/domains/audit/data-access/auditlog.repository.js'
import * as orgRepo from '@/domains/organizations/data-access/organization.repository.js'
import * as userRepo from '@/domains/users/data-access/user.repository.js'
import {
    getScopedOrganizationId,
    isOrganizationInScope,
} from '@/middlewares/authScope.js'
import type {
    Branch,
    BrandConfig,
} from '@/domains/branches/domain/branch.types.js'
import { canReadBranch } from '@/domains/branches/domain/branch.service.js'
import { assertSafeBrandConfig } from '@/domains/branches/domain/inheritance.js'
import {
    requireOrganizationRole,
    requireOrganizationMember,
    getOrganizationRole,
} from '@/domains/organizations/domain/org-permissions.service.js'
import {
    canBypassApproval,
    canRoleApprove,
    countEffectiveApprovals,
    hasReachedApprovalThreshold,
    resolveMergeApprovalPolicy,
    type OrgApprovalSettings,
} from '@/domains/shared/approval-policy.service.js'

function diffBrandConfigs(
    configA: BrandConfig,
    configB: BrandConfig
): Array<{ path: string; oldValue: string; newValue: string }> {
    const diffs: Array<{ path: string; oldValue: string; newValue: string }> =
        []

    function diffObj(
        prefix: string,
        a: Record<string, any> | undefined,
        b: Record<string, any> | undefined
    ) {
        const aObj = a ?? {}
        const bObj = b ?? {}
        const allKeys = new Set([...Object.keys(aObj), ...Object.keys(bObj)])

        for (const key of allKeys) {
            const path = prefix ? `${prefix}.${key}` : key
            const oldVal = aObj[key]
            const newVal = bObj[key]

            if (
                oldVal &&
                typeof oldVal === 'object' &&
                !Array.isArray(oldVal) &&
                newVal &&
                typeof newVal === 'object' &&
                !Array.isArray(newVal)
            ) {
                diffObj(path, oldVal, newVal)
            } else if (oldVal !== newVal) {
                diffs.push({
                    path,
                    oldValue: oldVal ?? '(default)',
                    newValue: newVal ?? '(default)',
                })
            }
        }
    }

    diffObj('colors', configA.colors, configB.colors)
    diffObj('radius', configA.radius, configB.radius)
    diffObj('shadows', configA.shadows, configB.shadows)
    diffObj('font', configA.font, configB.font)

    return diffs
}

function mergeConfigForTargetBranch(
    targetConfig: BrandConfig,
    sourceConfig: BrandConfig
): BrandConfig {
    // Both configs are user-controlled JSON; refuse unsafe keys before any
    // merge or store happens (audit #16, CWE-1321).
    assertSafeBrandConfig(targetConfig, 'target branch config')
    assertSafeBrandConfig(sourceConfig, 'source branch config')

    return {
        ...targetConfig,
        colors: {
            ...(targetConfig.colors ?? {}),
            ...(sourceConfig.colors ?? {}),
        },
        radius: {
            ...(targetConfig.radius ?? {}),
            ...(sourceConfig.radius ?? {}),
        },
        shadows: {
            ...(targetConfig.shadows ?? {}),
            ...(sourceConfig.shadows ?? {}),
        },
        font: {
            ...(targetConfig.font ?? {}),
            ...(sourceConfig.font ?? {}),
            ...(targetConfig.font?.weight || sourceConfig.font?.weight
                ? {
                      weight: {
                          ...(targetConfig.font?.weight ?? {}),
                          ...(sourceConfig.font?.weight ?? {}),
                      },
                  }
                : {}),
        },
        componentOverrides: {
            ...(targetConfig.componentOverrides ?? {}),
            ...(sourceConfig.componentOverrides ?? {}),
        },
        darkModeOverrides:
            targetConfig.darkModeOverrides || sourceConfig.darkModeOverrides
                ? {
                      colors: {
                          ...(targetConfig.darkModeOverrides?.colors ?? {}),
                          ...(sourceConfig.darkModeOverrides?.colors ?? {}),
                      },
                      radius: {
                          ...(targetConfig.darkModeOverrides?.radius ?? {}),
                          ...(sourceConfig.darkModeOverrides?.radius ?? {}),
                      },
                      shadows: {
                          ...(targetConfig.darkModeOverrides?.shadows ?? {}),
                          ...(sourceConfig.darkModeOverrides?.shadows ?? {}),
                      },
                      font: {
                          ...(targetConfig.darkModeOverrides?.font ?? {}),
                          ...(sourceConfig.darkModeOverrides?.font ?? {}),
                          ...(targetConfig.darkModeOverrides?.font?.weight ||
                          sourceConfig.darkModeOverrides?.font?.weight
                              ? {
                                    weight: {
                                        ...(targetConfig.darkModeOverrides?.font
                                            ?.weight ?? {}),
                                        ...(sourceConfig.darkModeOverrides?.font
                                            ?.weight ?? {}),
                                    },
                                }
                              : {}),
                      },
                  }
                : undefined,
    }
}

const toOrgPolicy = (
    organization: Awaited<ReturnType<typeof orgRepo.getOrganizationById>>
): OrgApprovalSettings | null => {
    if (!organization) return null
    return {
        defaultBranchId: organization.defaultBranchId,
        requireApprovalForMerge: organization.requireApprovalForMerge,
        requireApprovalForPublish: organization.requireApprovalForPublish,
        allowedApprovers: organization.allowedApprovers,
        minApprovals: organization.minApprovals,
        allowAdminBypass: organization.allowAdminBypass,
    }
}

const createPersonalPolicy = (targetBranchId: string): OrgApprovalSettings => ({
    defaultBranchId: targetBranchId,
    requireApprovalForMerge: true,
    requireApprovalForPublish: false,
    allowedApprovers: 'admins',
    minApprovals: 1,
    allowAdminBypass: true,
})

const normalizeOrgId = (
    sourceOrgId: string | null,
    targetOrgId: string | null
): string | null => {
    if (sourceOrgId && targetOrgId && sourceOrgId !== targetOrgId) {
        throw new ValidationError(
            'Source and target branches must belong to same organization context'
        )
    }
    return sourceOrgId || targetOrgId || null
}

const getRoleForMergeContext = async (
    organizationId: string | null,
    targetBranchCreatedBy: string,
    userId: string
): Promise<'admin' | 'editor' | 'viewer'> => {
    if (!organizationId) {
        return targetBranchCreatedBy === userId ? 'admin' : 'viewer'
    }
    return await getOrganizationRole(organizationId, userId, 'viewer')
}

export const createMergeRequest = async (
    organizationId: string | undefined,
    sourceBranchId: string,
    targetBranchId: string,
    title: string,
    description: string | undefined,
    userId: string,
    userEmail: string
) => {
    const source = await branchRepo.getBranchById(sourceBranchId)
    if (!source || !(await canReadBranch(source as unknown as Branch, userId)))
        throw new NotFoundError('Source branch')

    const target = await branchRepo.getBranchById(targetBranchId)
    if (!target || !(await canReadBranch(target as unknown as Branch, userId)))
        throw new NotFoundError('Target branch')

    const inferredOrgId = normalizeOrgId(
        source.organizationId,
        target.organizationId
    )
    const orgId = organizationId || inferredOrgId || null

    if (orgId) {
        await requireOrganizationRole(
            orgId,
            userId,
            ['admin', 'editor'],
            'Only admins and editors can create merge requests'
        )

        if (
            source.organizationId !== orgId ||
            target.organizationId !== orgId
        ) {
            throw new ValidationError(
                'Source and target branches must belong to organization'
            )
        }

        const organization = await orgRepo.getOrganizationById(orgId)
        if (
            organization?.defaultBranchId &&
            target.id !== organization.defaultBranchId
        ) {
            throw new ValidationError(
                'Merge requests can only target the organization default branch'
            )
        }
    } else {
        if (
            !isOrganizationInScope(orgId) ||
            (source.createdBy !== userId && target.createdBy !== userId)
        ) {
            throw new ForbiddenError(
                'Only branch owners can create merge requests without organization'
            )
        }
    }

    if (source.id === target.id) {
        throw new ValidationError(
            'Source and target branches must be different'
        )
    }

    // Reject polluted configs up front instead of persisting them into the
    // stored diff (audit #16, CWE-1321).
    assertSafeBrandConfig(target.tokenConfig, 'target branch config')
    assertSafeBrandConfig(source.tokenConfig, 'source branch config')

    const diff = diffBrandConfigs(target.tokenConfig, source.tokenConfig)

    let lockViolations: unknown = null
    if (orgId) {
        try {
            const violations = await lockService.validateBranchAgainstLocks(
                orgId,
                source.tokenConfig,
                target.tokenConfig
            )
            if (violations.length > 0) {
                lockViolations = violations
            }
        } catch {
            // Ignore lock validation bootstrap failures.
        }
    }

    const mr = await mrRepo.createMergeRequest({
        organizationId: orgId,
        sourceBranchId: source.id,
        sourceBranchName: source.name,
        targetBranchId: target.id,
        targetBranchName: target.name,
        title,
        description,
        diff,
        lockViolations,
        requestedBy: userId,
    })

    if (orgId) {
        await auditLogRepo.createAuditLog({
            organizationId: orgId,
            action: 'merge_request_created',
            actorId: userId,
            actorEmail: userEmail,
            targetType: 'merge_request',
            targetId: mr.id,
            metadata: {
                sourceBranchId: source.id,
                sourceBranchName: source.name,
                targetBranchId: target.id,
                targetBranchName: target.name,
            },
        })
    }

    return mr
}

export const getMergeRequest = async (id: string, requesterUserId?: string) => {
    const mr = await mrRepo.getMergeRequest(id)
    if (!mr) throw new NotFoundError('Merge request')

    if (requesterUserId) {
        if (mr.organizationId) {
            await requireOrganizationMember(mr.organizationId, requesterUserId)
        } else {
            if (!isOrganizationInScope(mr.organizationId)) {
                throw new ForbiddenError('Access denied')
            }
            const [requester, source, target] = await Promise.all([
                userRepo.findUserById(requesterUserId),
                branchRepo.getBranchById(mr.sourceBranchId),
                branchRepo.getBranchById(mr.targetBranchId),
            ])
            if (!requester || !source || !target) {
                throw new ForbiddenError('Access denied')
            }

            const allowedUsers = new Set([
                mr.requestedBy,
                source.createdBy,
                target.createdBy,
            ])
            if (!allowedUsers.has(requesterUserId)) {
                throw new ForbiddenError('Access denied')
            }
        }
    }

    return mr
}

export const listMergeRequests = async (
    options: {
        organizationId?: string
        status?: 'pending' | 'approved' | 'rejected' | 'merged' | 'cancelled'
        requestedBy?: string
        sourceBranchId?: string
        targetBranchId?: string
        limit?: number
        cursor?: string
    },
    requesterUserId?: string
) => {
    const organizationId = options.organizationId || getScopedOrganizationId()

    if (organizationId && requesterUserId) {
        await requireOrganizationMember(organizationId, requesterUserId)
        return mrRepo.listMergeRequests({ ...options, organizationId })
    }

    // Without an organization to check membership against, callers may only
    // list their own merge requests (CWE-639).
    if (requesterUserId) {
        if (options.requestedBy && options.requestedBy !== requesterUserId) {
            throw new ForbiddenError('Access denied')
        }
        return mrRepo.listMergeRequests({
            ...options,
            requestedBy: requesterUserId,
        })
    }
    return mrRepo.listMergeRequests(options)
}

export const approveMergeRequest = async (
    id: string,
    reviewComment: string | undefined,
    userId: string,
    userEmail: string
) => {
    const mr = await getMergeRequest(id, userId)
    if (mr.status !== 'pending') {
        throw new ValidationError('Only pending merge requests can be approved')
    }
    if (mr.requestedBy === userId) {
        throw new ForbiddenError('You cannot approve your own merge request')
    }

    const target = await branchRepo.getBranchById(mr.targetBranchId)
    if (!target) throw new NotFoundError('Target branch')

    const organization = mr.organizationId
        ? await orgRepo.getOrganizationById(mr.organizationId)
        : null
    const policy = resolveMergeApprovalPolicy(
        target,
        toOrgPolicy(organization) || createPersonalPolicy(target.id)
    )

    const userName =
        (await userRepo.findUserById(userId))?.displayName || userEmail
    const userRole = await getRoleForMergeContext(
        mr.organizationId,
        target.createdBy,
        userId
    )

    if (!canRoleApprove(policy, userRole, userId)) {
        throw new ForbiddenError(
            'You are not allowed to approve this merge request'
        )
    }

    await mrRepo.addMergeRequestApproval(id, {
        userId,
        userName,
        userRole,
    })

    const latest = await mrRepo.getMergeRequest(id)
    if (!latest) throw new NotFoundError('Merge request')

    const approved = hasReachedApprovalThreshold(
        countEffectiveApprovals(latest.approvals, latest.requestedBy),
        policy
    )
    const updated = await mrRepo.updateMergeRequestStatus(id, {
        status: approved ? 'approved' : 'pending',
        reviewedBy: approved ? userId : undefined,
        reviewComment,
    })

    if (mr.organizationId) {
        await auditLogRepo.createAuditLog({
            organizationId: mr.organizationId,
            action: 'merge_request_approved',
            actorId: userId,
            actorEmail: userEmail,
            targetType: 'merge_request',
            targetId: id,
            metadata: {
                reviewComment: reviewComment || null,
            },
        })
    }

    return updated
}

export const rejectMergeRequest = async (
    id: string,
    reviewComment: string | undefined,
    userId: string,
    userEmail: string
) => {
    const mr = await getMergeRequest(id, userId)

    const target = await branchRepo.getBranchById(mr.targetBranchId)
    if (!target) throw new NotFoundError('Target branch')

    const userRole = await getRoleForMergeContext(
        mr.organizationId,
        target.createdBy,
        userId
    )
    if (userRole !== 'admin') {
        throw new ForbiddenError('Only admins can reject merge requests')
    }

    if (mr.status !== 'pending' && mr.status !== 'approved') {
        throw new ValidationError(
            'Only pending or approved merge requests can be rejected'
        )
    }

    const updated = await mrRepo.updateMergeRequestStatus(id, {
        status: 'rejected',
        reviewedBy: userId,
        reviewComment,
    })

    if (mr.organizationId) {
        await auditLogRepo.createAuditLog({
            organizationId: mr.organizationId,
            action: 'merge_request_rejected',
            actorId: userId,
            actorEmail: userEmail,
            targetType: 'merge_request',
            targetId: id,
            metadata: {
                reviewComment: reviewComment || null,
            },
        })
    }

    return updated
}

export const mergeMergeRequest = async (
    id: string,
    userId: string,
    userEmail: string
) => {
    const mr = await getMergeRequest(id, userId)

    const source = await branchRepo.getBranchById(mr.sourceBranchId)
    if (!source) throw new NotFoundError('Source branch')

    const target = await branchRepo.getBranchById(mr.targetBranchId)
    if (!target) throw new NotFoundError('Target branch')

    const organization = mr.organizationId
        ? await orgRepo.getOrganizationById(mr.organizationId)
        : null
    const policy = resolveMergeApprovalPolicy(
        target,
        toOrgPolicy(organization) || createPersonalPolicy(target.id)
    )

    const userRole = await getRoleForMergeContext(
        mr.organizationId,
        target.createdBy,
        userId
    )
    const isAdmin = userRole === 'admin'
    if (!isAdmin) {
        throw new ForbiddenError('Only admins can merge merge requests')
    }

    const bypassAllowed = canBypassApproval(policy, userRole)
    // The requester's own approval never counts toward the threshold
    // (rescan hardening, CWE-863).
    const effectiveApprovalCount = countEffectiveApprovals(
        mr.approvals,
        mr.requestedBy
    )
    const approvalsMet = hasReachedApprovalThreshold(
        effectiveApprovalCount,
        policy
    )

    if (policy.requireApproval && !approvalsMet && !bypassAllowed) {
        throw new ValidationError(
            `This merge request requires at least ${policy.minApprovals} approvals`
        )
    }

    const mergedTargetConfig = mergeConfigForTargetBranch(
        target.tokenConfig,
        source.tokenConfig
    )

    if (mr.organizationId) {
        // Validate the config we are about to write, not just the inputs:
        // a merge that changes or drops a locked path must be rejected
        // (audit #16 — lock bypass via omitted locked paths).
        const lockViolations = await lockService.validateMergedBranchConfig(
            mr.organizationId,
            mergedTargetConfig,
            target.tokenConfig
        )
        if (lockViolations.length > 0) {
            throw new ValidationError(
                'Cannot merge: locked token paths must keep their current values'
            )
        }
    }

    // Claim-then-apply in a single transaction (rescan round-2, CWE-367):
    // the conditional status flip serializes concurrent merges and loses to
    // a racing cancel instead of overwriting it.
    const updated = await mrRepo.applyMerge(
        id,
        mr.status,
        userId,
        mr.targetBranchId,
        mergedTargetConfig
    )
    if (!updated) {
        throw new ValidationError('This merge request is no longer mergeable')
    }

    if (mr.organizationId) {
        await auditLogRepo.createAuditLog({
            organizationId: mr.organizationId,
            action:
                policy.requireApproval && !approvalsMet && bypassAllowed
                    ? 'merge_request_merged_admin_bypass'
                    : 'merge_request_merged',
            actorId: userId,
            actorEmail: userEmail,
            targetType: 'merge_request',
            targetId: id,
            metadata: {
                sourceBranchId: mr.sourceBranchId,
                targetBranchId: mr.targetBranchId,
                usedAdminBypass:
                    policy.requireApproval && !approvalsMet && bypassAllowed,
                approvalCount: effectiveApprovalCount,
                minRequired: policy.minApprovals,
            },
        })
    }

    return updated
}

export const cancelMergeRequest = async (
    id: string,
    userId: string,
    _userEmail: string
) => {
    const mr = await getMergeRequest(id, userId)
    if (mr.status !== 'pending') {
        throw new ValidationError(
            'Only pending merge requests can be cancelled'
        )
    }

    if (mr.organizationId) {
        const membership = await requireOrganizationMember(
            mr.organizationId,
            userId
        )
        const isAdmin = membership.role === 'admin'
        if (mr.requestedBy !== userId && !isAdmin) {
            throw new ForbiddenError(
                'Only the requestor or an admin can cancel'
            )
        }
    } else if (mr.requestedBy !== userId) {
        throw new ForbiddenError('Only the requestor can cancel')
    }

    return mrRepo.cancelMergeRequest(id)
}

// Backward-compatible aliases. Prefer full names in new code.
export const createMR = createMergeRequest
export const getMR = getMergeRequest
export const listMRs = listMergeRequests
export const approveMR = approveMergeRequest
export const rejectMR = rejectMergeRequest
export const mergeMR = mergeMergeRequest
export const cancelMR = cancelMergeRequest
