import { Router, type IRouter, type Request, type Response } from 'express'
import { authenticate, requireRole } from '@/middlewares/auth.js'
import { asyncHandler } from '@/middlewares/errorHandler.js'
import {
    validate,
    createOrgSchema,
    listAuditLogsSchema,
    listOrganizationsSchema,
    updateOrgSchema,
    addMemberSchema,
    updateMemberRoleSchema,
} from '@/middlewares/validate.js'
import { parseLimit } from '@/utils/pagination.js'
import * as orgRepo from '../data-access/organization.repository.js'
import * as auditLogRepo from '@/domains/audit/data-access/auditlog.repository.js'
import { maskEmail, maskDisplayName } from '@/utils/crypto.js'
import { NotFoundError } from '@/errors/AppError.js'
import {
    requireOrganizationMember,
    requireOrganizationRole,
} from '@/domains/organizations/domain/org-permissions.service.js'

const router: IRouter = Router()

const isSystemAdmin = (req: Request): boolean => req.user?.role === 'admin'

const requireOrgAdminOrSystemAdmin = async (
    req: Request,
    organizationId: string
) => {
    if (isSystemAdmin(req)) return

    await requireOrganizationRole(
        organizationId,
        req.user!.id,
        ['admin'],
        'Only organization admins can perform this action'
    )
}

/**
 * System admins may administer organizations they do not belong to (platform
 * operations). Make every such cross-tenant intervention traceable in the
 * organization's audit trail (audit #13, CWE-566).
 */
const auditSystemAdminBypass = async (
    req: Request,
    organizationId: string,
    operation: string,
    extra: { targetUserId?: string; role?: string } = {}
): Promise<void> => {
    if (!isSystemAdmin(req)) return

    await auditLogRepo.createAuditLog({
        organizationId,
        action: 'system_admin_cross_tenant_action',
        actorId: req.user!.id,
        actorEmail: req.user!.email,
        targetType: 'organization',
        targetId: organizationId,
        metadata: {
            operation,
            viaSystemAdmin: true,
            ...extra,
        },
    })
}

// ---------------------------------------------------------------------------
// List Organizations (admin only)
// ---------------------------------------------------------------------------
router.get(
    '/',
    authenticate,
    requireRole('admin'),
    validate({ query: listOrganizationsSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        const { organizations, nextCursor } = await orgRepo.listOrganizations({
            limit: parseLimit(req.query.limit, 20),
            cursor: req.query.cursor as string,
        })
        res.json({ success: true, data: { organizations, nextCursor } })
    })
)

// ---------------------------------------------------------------------------
// Get Organization by ID
// ---------------------------------------------------------------------------
router.get(
    '/:id',
    authenticate,
    asyncHandler(async (req: Request, res: Response) => {
        const org = await orgRepo.getOrganizationById(req.params.id)
        if (!org) {
            res.status(404).json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Organization not found' },
            })
            return
        }

        if (!isSystemAdmin(req)) {
            await requireOrganizationMember(req.params.id, req.user!.id)
        }

        res.json({ success: true, data: { organization: org } })
    })
)

// ---------------------------------------------------------------------------
// Create Organization (admin only)
// ---------------------------------------------------------------------------
router.post(
    '/',
    authenticate,
    requireRole('admin'),
    validate({ body: createOrgSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        const org = await orgRepo.createOrganization({
            name: req.body.name,
            slug: req.body.slug,
        })
        res.status(201).json({ success: true, data: { organization: org } })
    })
)

// ---------------------------------------------------------------------------
// Self-Service Org Creation (onboarding)
//
// Any authenticated user who is NOT yet in an org can create one.
// They automatically become the org admin. This enables smooth onboarding
// without needing a superadmin to manually create orgs for new users.
// ---------------------------------------------------------------------------
router.post(
    '/onboarding',
    authenticate,
    validate({ body: createOrgSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        // Check if user is already a member of an organization
        const existingOrgs = await orgRepo.getMemberOrganizations(req.user!.id)
        if (existingOrgs.length > 0) {
            res.status(409).json({
                success: false,
                error: {
                    code: 'ALREADY_IN_ORG',
                    message:
                        'You are already a member of an organization. Use the admin panel to create additional orgs.',
                },
            })
            return
        }

        // Create the org and add the user as admin
        const org = await orgRepo.createOrganization({
            name: req.body.name,
            slug: req.body.slug,
        })

        await orgRepo.addMember({
            organizationId: org.id,
            userId: req.user!.id,
            role: 'admin',
        })

        res.status(201).json({
            success: true,
            data: {
                organization: org,
                message: 'Organization created. You are now the admin.',
            },
        })
    })
)

// ---------------------------------------------------------------------------
// Update Organization
// ---------------------------------------------------------------------------
router.patch(
    '/:id',
    authenticate,
    validate({ body: updateOrgSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        await requireOrgAdminOrSystemAdmin(req, req.params.id)
        await auditSystemAdminBypass(req, req.params.id, 'organization_updated')

        const org = await orgRepo.updateOrganization(req.params.id, req.body)
        if (!org) {
            res.status(404).json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Organization not found' },
            })
            return
        }
        res.json({ success: true, data: { organization: org } })
    })
)

router.patch(
    '/:id/approval-settings',
    authenticate,
    validate({ body: updateOrgSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        await requireOrganizationRole(
            req.params.id,
            req.user!.id,
            ['admin'],
            'Only organization admins can update approval settings'
        )

        const updatePayload = {
            requireApprovalForMerge: req.body.requireApprovalForMerge,
            requireApprovalForPublish: req.body.requireApprovalForPublish,
            allowedApprovers: req.body.allowedApprovers,
            minApprovals: req.body.minApprovals,
            allowAdminBypass: req.body.allowAdminBypass,
        }

        const organization = await orgRepo.updateOrganization(
            req.params.id,
            updatePayload
        )
        if (!organization) {
            throw new NotFoundError('Organization')
        }

        await auditLogRepo.createAuditLog({
            organizationId: req.params.id,
            action: 'organization_settings_updated',
            actorId: req.user!.id,
            actorEmail: req.user!.email,
            targetType: 'organization',
            targetId: req.params.id,
            metadata: updatePayload,
        })

        res.json({
            success: true,
            data: { organization },
            message: 'Organization approval settings updated',
        })
    })
)

// ---------------------------------------------------------------------------
// List Members
// ---------------------------------------------------------------------------
router.get(
    '/:id/members',
    authenticate,
    asyncHandler(async (req: Request, res: Response) => {
        if (!isSystemAdmin(req)) {
            await requireOrganizationMember(req.params.id, req.user!.id)
        }

        const members = await orgRepo.listMembers(req.params.id)
        const maskedMembers = members.map((m: any) => ({
            ...m,
            user: m.user
                ? {
                      ...m.user,
                      email: maskEmail(m.user.email),
                      displayName: maskDisplayName(m.user.displayName),
                  }
                : m.user,
        }))
        res.json({ success: true, data: { members: maskedMembers } })
    })
)

// ---------------------------------------------------------------------------
// Add Member
// ---------------------------------------------------------------------------
router.post(
    '/:id/members',
    authenticate,
    validate({ body: addMemberSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        await requireOrgAdminOrSystemAdmin(req, req.params.id)
        await auditSystemAdminBypass(req, req.params.id, 'member_added', {
            targetUserId: req.body.userId,
            role: req.body.role,
        })

        const member = await orgRepo.addMember({
            organizationId: req.params.id,
            userId: req.body.userId,
            role: req.body.role,
        })
        res.status(201).json({ success: true, data: { member } })
    })
)

// ---------------------------------------------------------------------------
// Remove Member
// ---------------------------------------------------------------------------
router.delete(
    '/:id/members/:userId',
    authenticate,
    asyncHandler(async (req: Request, res: Response) => {
        await requireOrgAdminOrSystemAdmin(req, req.params.id)
        await auditSystemAdminBypass(req, req.params.id, 'member_removed', {
            targetUserId: req.params.userId,
        })

        await orgRepo.removeMember(req.params.id, req.params.userId)
        res.json({ success: true, message: 'Member removed' })
    })
)

// ---------------------------------------------------------------------------
// Update Member Role
// ---------------------------------------------------------------------------
router.patch(
    '/:id/members/:userId/role',
    authenticate,
    validate({ body: updateMemberRoleSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        await requireOrgAdminOrSystemAdmin(req, req.params.id)
        await auditSystemAdminBypass(
            req,
            req.params.id,
            'member_role_updated',
            {
                targetUserId: req.params.userId,
                role: req.body.role,
            }
        )

        const member = await orgRepo.updateMemberRole(
            req.params.id,
            req.params.userId,
            req.body.role
        )
        res.json({ success: true, data: { member } })
    })
)

// ---------------------------------------------------------------------------
// Audit Logs
// ---------------------------------------------------------------------------
router.get(
    '/:id/audit-logs',
    authenticate,
    validate({ query: listAuditLogsSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        await requireOrgAdminOrSystemAdmin(req, req.params.id)
        await auditSystemAdminBypass(req, req.params.id, 'audit_logs_viewed')

        const { logs, nextCursor } = await auditLogRepo.listAuditLogs({
            organizationId: req.params.id,
            action: req.query.action as any,
            targetType: req.query.targetType as
                | auditLogRepo.AuditTargetType
                | undefined,
            targetId: req.query.targetId as string,
            actorId: req.query.actorId as string,
            limit: parseLimit(req.query.limit, 50),
            cursor: req.query.cursor as string,
        })
        res.json({ success: true, data: { logs, nextCursor } })
    })
)

export default router
