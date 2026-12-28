import { verifyJwtToken } from '@/domains/auth/domain/auth.service.js'
import { UnauthorizedError, ForbiddenError } from '@/errors/AppError.js'
import * as apiKeyRepo from '@/domains/apikeys/data-access/apikey.repository.js'
import { runWithApiKeyScope } from '@/middlewares/authScope.js'
import * as userRepo from '@/domains/users/data-access/user.repository.js'
import type { JwtPayload } from '@/domains/auth/domain/auth.types.js'

/**
 * Verifies a JWT that may act as a session. Refresh tokens never qualify: they
 * are only redeemable at /auth/refresh. A cli_export token qualifies until it
 * is exchanged, because the CLI also accepts one directly through
 * BLEND_STUDIO_API_TOKEN; after that it must be dead everywhere (CWE-613).
 */
const verifySessionToken = async (token: string): Promise<JwtPayload> => {
    // The type allowlist is enforced inside verifyJwtToken so no caller can
    // forget it (rescan hardening, CWE-347).
    const decoded = verifyJwtToken(token, { types: ['access', 'cli_export'] })

    if (
        decoded.type === 'cli_export' &&
        decoded.jti &&
        (await userRepo.isCliExportTokenConsumed(decoded.jti))
    ) {
        throw new UnauthorizedError(
            'This CLI token was already used. Generate a new one in Studio.'
        )
    }
    return decoded
}

/** Authorization header (JWT or API key), else the browser's httpOnly cookie. */
export const getRequestToken = (req: any): string | undefined => {
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.substring(7)
        if (token) return token
    }
    return req.cookies?.accessToken || undefined
}

export const authenticate = async (
    req: any,
    _res: any,
    next: any
): Promise<void> => {
    try {
        const token = getRequestToken(req)
        if (!token) {
            throw new UnauthorizedError('No token provided')
        }

        // API key path
        if (token.startsWith('bts_')) {
            const apiKey = await apiKeyRepo.validateApiKey(token)
            if (!apiKey) {
                throw new UnauthorizedError('Invalid or revoked API key')
            }

            const user = await userRepo.findUserById(apiKey.userId)
            if (!user || !user.isActive) {
                throw new UnauthorizedError('API key user not found')
            }

            const membership = await userRepo.findUserMembershipInOrganization(
                apiKey.userId,
                apiKey.organizationId
            )
            if (!membership) {
                throw new UnauthorizedError(
                    'API key owner is no longer a member of its organization'
                )
            }

            req.user = {
                id: user.id,
                email: user.email,
                // System roles span every organization, so a key never
                // inherits its owner's. Organization roles still apply.
                role: 'viewer',
                displayName: user.displayName || '',
                organizationId: apiKey.organizationId,
                authMethod: 'api_key',
            }

            runWithApiKeyScope(apiKey.organizationId, () => next())
            return
        }

        // JWT path
        const decoded = await verifySessionToken(token)

        const user = await userRepo.findUserById(decoded.userId)
        if (!user || !user.isActive) {
            throw new UnauthorizedError('User is inactive or no longer exists')
        }

        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            displayName: user.displayName || '',
            authMethod: 'jwt',
            tokenType: decoded.type,
            tokenScope: decoded.scope,
        }

        next()
    } catch (error) {
        next(error)
    }
}

/**
 * Restricts a route to a login session started in the browser. Use it on routes
 * that manage the user's own account or credentials: an API key acts for an
 * organization, not for its owner, and neither a cli_export token nor a CLI
 * session may mint further credentials (CWE-613, CWE-863).
 */
export const requireSession = (req: any, _res: any, next: any): void => {
    if (
        req.user?.authMethod !== 'jwt' ||
        req.user.tokenType !== 'access' ||
        req.user.tokenScope
    ) {
        next(new ForbiddenError('This action requires a signed-in session'))
        return
    }
    next()
}

export const requireRole = (...allowedRoles: string[]) => {
    return (req: any, _res: any, next: any): void => {
        if (!req.user) {
            next(new UnauthorizedError('Authentication required'))
            return
        }

        if (!allowedRoles.includes(req.user.role)) {
            next(
                new ForbiddenError(
                    `Required role: ${allowedRoles.join(' or ')}`
                )
            )
            return
        }

        next()
    }
}

export const optionalAuth = async (
    req: any,
    _res: any,
    next: any
): Promise<void> => {
    try {
        let token: string | undefined

        const authHeader = req.headers.authorization
        if (authHeader?.startsWith('Bearer ')) {
            token = authHeader.substring(7)
        }

        if (!token && req.cookies?.accessToken) {
            token = req.cookies.accessToken
        }

        if (token && !token.startsWith('bts_')) {
            const decoded = await verifySessionToken(token)
            const user = await userRepo.findUserById(decoded.userId)

            if (user?.isActive) {
                req.user = {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    displayName: user.displayName || '',
                    authMethod: 'jwt',
                    tokenType: decoded.type,
                    tokenScope: decoded.scope,
                }
            }
        }

        next()
    } catch {
        next()
    }
}
