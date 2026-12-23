import { Router, type IRouter, type Request, type Response } from 'express'
import {
    authenticate,
    requireRole,
    requireSession,
} from '@/middlewares/auth.js'
import { asyncHandler } from '@/middlewares/errorHandler.js'
import {
    validate,
    listUsersSchema,
    updateUserSchema,
} from '@/middlewares/validate.js'
import { parseLimit, parsePage } from '@/utils/pagination.js'
import {
    listUsers,
    findUserById,
    updateUserProfile,
    updateUserRole,
    softDeleteUser,
} from '../data-access/user.repository.js'
import * as auditLogRepo from '@/domains/audit/data-access/auditlog.repository.js'
import { maskEmail, maskDisplayName } from '@/utils/crypto.js'

const router: IRouter = Router()

router.get(
    '/',
    authenticate,
    requireRole('admin'),
    validate({ query: listUsersSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        const page = parsePage(req.query.page)
        const limit = parseLimit(req.query.limit, 20)
        const organizationId = req.query.organizationId as string

        const { users, total } = await listUsers({
            page,
            limit,
            organizationId,
        })

        const maskedUsers = users.map((u: any) => ({
            ...u,
            email: maskEmail(u.email),
            displayName: maskDisplayName(u.displayName),
        }))

        res.json({
            success: true,
            data: {
                users: maskedUsers,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        })
    })
)

router.get(
    '/:id',
    authenticate,
    requireSession,
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params

        if (id !== req.user?.id && req.user?.role !== 'admin') {
            res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Can only view your own profile',
                },
            })
            return
        }

        const user = await findUserById(id)

        if (!user) {
            res.status(404).json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'User not found' },
            })
            return
        }

        // Non-self callers (admins included) get a masked projection, never
        // the raw row: the raw row carries googleId, the real email and
        // membership-adjacent fields that no cross-lookup needs (rescan
        // round-2, CWE-200).
        if (id === req.user?.id) {
            res.json({ success: true, data: { user } })
            return
        }

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: maskEmail(user.email),
                    displayName: maskDisplayName(user.displayName),
                    photoUrl: user.photoUrl,
                    role: user.role,
                    isActive: user.isActive,
                },
            },
        })
    })
)

router.patch(
    '/:id',
    authenticate,
    requireSession,
    validate({ body: updateUserSchema }),
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params

        if (id !== req.user?.id && req.user?.role !== 'admin') {
            res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Can only update your own profile',
                },
            })
            return
        }

        const { displayName, photoUrl, role } = req.body

        if (role && req.user?.role !== 'admin') {
            res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Only admins can change roles',
                },
            })
            return
        }

        if (role && id === req.user?.id) {
            res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'You cannot change your own role',
                },
            })
            return
        }

        let user
        if (role && req.user?.role === 'admin') {
            const previousUser = await findUserById(id)
            user = await updateUserRole(id, role)

            if (previousUser && req.user!.organizationId) {
                await auditLogRepo.createAuditLog({
                    organizationId: req.user!.organizationId,
                    action: 'user_role_changed',
                    actorId: req.user!.id,
                    actorEmail: req.user!.email,
                    targetType: 'user',
                    targetId: id,
                    metadata: {
                        previousRole: previousUser.role,
                        newRole: role,
                        changedBy: req.user!.id,
                    },
                })
            }
        } else {
            user = await updateUserProfile(id, { displayName, photoUrl })
        }

        res.json({ success: true, data: { user } })
    })
)

router.delete(
    '/:id',
    authenticate,
    requireSession,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
        const previousUser = await findUserById(req.params.id)
        await softDeleteUser(req.params.id)

        if (previousUser && req.user!.organizationId) {
            await auditLogRepo.createAuditLog({
                organizationId: req.user!.organizationId,
                action: 'user_deactivated',
                actorId: req.user!.id,
                actorEmail: req.user!.email,
                targetType: 'user',
                targetId: req.params.id,
                metadata: {
                    previousRole: previousUser.role,
                },
            })
        }

        res.json({ success: true, message: 'User deactivated' })
    })
)

export default router
