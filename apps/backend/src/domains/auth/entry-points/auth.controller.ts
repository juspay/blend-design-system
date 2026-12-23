import type { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { env } from '@/config/index.js'
import { logger } from '@/utils/logger.js'
import { maskEmail, hashPII } from '@/utils/crypto.js'
import {
    ForbiddenError,
    NotFoundError,
    UnauthorizedError,
    ValidationError,
} from '@/errors/AppError.js'
import {
    generateAuthUrl,
    exchangeCodeForTokens,
    generateTokens,
    generateCliExportToken,
    verifyJwtToken,
    hashToken,
} from '../domain/auth.service.js'
import {
    findUserByEmail,
    findUserByGoogleId,
    findUserById,
    findOrCreateUser,
    updateUserLogin,
    storeRefreshToken,
    findRefreshToken,
    revokeRefreshToken,
    revokeRefreshTokenFamily,
    revokeAllUserRefreshTokens,
    consumeCliExportToken,
    linkGoogleId,
} from '../data-access/auth.repository.js'
import { getRequestToken } from '@/middlewares/auth.js'
import * as auditLogRepo from '@/domains/audit/data-access/auditlog.repository.js'

const REFRESH_TOKEN_EXPIRES_DAYS = 30
const cookieSameSite = env.NODE_ENV === 'production' ? 'none' : 'lax'

const OAUTH_STATE_COOKIE = 'oauthState'
const oauthStateCookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api',
} as const

const issueGoogleAuthUrl = (res: Response): string => {
    const state = crypto.randomBytes(32).toString('hex')
    res.cookie(OAUTH_STATE_COOKIE, state, {
        ...oauthStateCookieOptions,
        maxAge: 10 * 60 * 1000,
    })
    return generateAuthUrl(state)
}

export const getGoogleAuthUrl = async (_req: Request, res: Response) => {
    res.json({ success: true, data: { url: issueGoogleAuthUrl(res) } })
}

export const startGoogleLogin = async (_req: Request, res: Response) => {
    res.redirect(issueGoogleAuthUrl(res))
}

const isValidOAuthState = (req: Request): boolean => {
    const expected = req.cookies?.[OAUTH_STATE_COOKIE]
    const received = (req.query as { state?: string }).state
    if (typeof expected !== 'string' || typeof received !== 'string') {
        return false
    }
    const a = Buffer.from(expected)
    const b = Buffer.from(received)
    return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export const getCsrfToken = async (_req: Request, res: Response) => {
    const token = crypto.randomBytes(32).toString('hex')

    res.cookie('csrfToken', token, {
        httpOnly: false,
        secure: env.NODE_ENV === 'production',
        sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/api',
    })

    res.setHeader('Cache-Control', 'no-store')
    res.json({ success: true, data: { csrfToken: token } })
}

export const googleCallback = async (req: Request, res: Response) => {
    const code = (req.query as { code?: string }).code
    const callbackContext = {
        requestHost: req.get('host'),
        requestOrigin: req.get('origin'),
        requestReferer: req.get('referer'),
        frontendUrl: env.FRONTEND_URL,
        googleRedirectUri: env.GOOGLE_REDIRECT_URI,
    }

    if (typeof code !== 'string' || code.length === 0) {
        logger.warn(
            { ...callbackContext, reason: 'missing_code' },
            'Google callback missing authorization code'
        )
        return res.redirect(`${env.FRONTEND_URL}/login?error=no_code`)
    }

    const stateIsValid = isValidOAuthState(req)
    res.clearCookie(OAUTH_STATE_COOKIE, oauthStateCookieOptions)
    if (!stateIsValid) {
        logger.warn(
            { ...callbackContext, reason: 'invalid_state' },
            'Google callback state mismatch'
        )
        return res.redirect(`${env.FRONTEND_URL}/login?error=invalid_state`)
    }

    try {
        logger.info(
            {
                ...callbackContext,
                codeLength: code.length,
            },
            'Processing Google OAuth callback'
        )
        const googleUser = await exchangeCodeForTokens(code)
        let user = await findUserByGoogleId(googleUser.googleId)
        let isNewUser = false

        if (!user) {
            // From here the email decides which account is used, so it must be
            // one Google has verified (CWE-287).
            if (!googleUser.emailVerified) {
                logger.warn(
                    { ...callbackContext, reason: 'email_not_verified' },
                    'Google login rejected: email is not verified'
                )
                return res.redirect(
                    `${env.FRONTEND_URL}/login?error=email_not_verified`
                )
            }

            const existingUser = await findUserByEmail(googleUser.email)
            if (existingUser) {
                // A verified email can be reassigned to someone else, so an
                // account already tied to another Google identity is refused.
                const linked =
                    !existingUser.googleId &&
                    existingUser.isActive &&
                    (await linkGoogleId(existingUser.id, googleUser.googleId))
                if (!linked) {
                    logger.warn(
                        {
                            ...callbackContext,
                            userId: existingUser.id,
                            reason: 'account_link_refused',
                        },
                        'Google login rejected: account cannot be linked'
                    )
                    return res.redirect(
                        `${env.FRONTEND_URL}/login?error=account_conflict`
                    )
                }
                logger.info(
                    { userId: existingUser.id },
                    'Google identity linked to existing user'
                )
                user = (await updateUserLogin(existingUser.id)) ?? existingUser
            } else {
                user = await findOrCreateUser({
                    email: googleUser.email,
                    displayName: googleUser.displayName,
                    photoUrl: googleUser.photoUrl,
                    googleId: googleUser.googleId,
                })
                isNewUser = true
                logger.info(
                    { userId: user.id, email: maskEmail(user.email) },
                    'New user registered'
                )

                const memberships = await (
                    await import('@/domains/users/data-access/user.repository.js')
                ).findUserMemberships(user.id)
                const orgId = memberships?.[0]?.organizationId
                if (orgId) {
                    await auditLogRepo.createAuditLog({
                        organizationId: orgId,
                        action: 'user_created',
                        actorId: user.id,
                        actorEmail: user.email,
                        targetType: 'user',
                        targetId: user.id,
                        metadata: {
                            emailHash: hashPII(user.email),
                            role: user.role,
                            provider: 'google',
                        },
                    })
                }
            }
        } else if (user.isActive) {
            const updated = await updateUserLogin(user.id)
            if (updated) user = updated
        }

        if (!user) {
            return res.redirect(
                `${env.FRONTEND_URL}/login?error=user_creation_failed`
            )
        }

        if (!user.isActive) {
            return res.redirect(
                `${env.FRONTEND_URL}/login?error=account_inactive`
            )
        }

        const tokens = generateTokens({
            userId: user.id,
            email: user.email,
            role: user.role,
        })

        const refreshTokenHash = hashToken(tokens.refreshToken)
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRES_DAYS)
        await storeRefreshToken(
            user.id,
            refreshTokenHash,
            expiresAt,
            crypto.randomUUID()
        )

        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: cookieSameSite,
            maxAge: REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
            path: '/api',
        })

        // Set access token as httpOnly cookie for secure browser requests.
        // The redirect still passes the token in the URL for the frontend
        // auth-callback page to do the initial setup, but subsequent requests
        // use the cookie automatically via credentials: 'include'.
        const accessTokenMaxDays = 7
        res.cookie('accessToken', tokens.accessToken, {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: cookieSameSite,
            maxAge: accessTokenMaxDays * 24 * 60 * 60 * 1000,
            path: '/api',
        })

        logger.info(
            {
                ...callbackContext,
                userId: user.id,
                email: maskEmail(user.email),
                isNewUser,
            },
            'Google OAuth callback completed successfully'
        )
        res.redirect(`${env.FRONTEND_URL}/auth-callback?newUser=${isNewUser}`)
    } catch (error: any) {
        // Log the message only — full stacks raised during token exchange
        // can embed request context (authorization codes, client ids) that
        // must not reach the log aggregator (audit #8, CWE-209).
        logger.error(
            {
                ...callbackContext,
                error: error.message || error,
                name: error.name,
            },
            'Google auth callback failed'
        )
        res.redirect(`${env.FRONTEND_URL}/login?error=auth_failed`)
    }
}

const DEVICE_SECRET_MIN_LENGTH = 32
const DEVICE_SECRET_MAX_LENGTH = 256

/** Secret the CLI generated at login; proves a request comes from that device. */
const getBodyDeviceSecret = (req: Request): string | null => {
    const value = (req.body as { deviceSecret?: unknown } | undefined)
        ?.deviceSecret
    return typeof value === 'string' &&
        value.length >= DEVICE_SECRET_MIN_LENGTH &&
        value.length <= DEVICE_SECRET_MAX_LENGTH
        ? value
        : null
}

const isSameHash = (a: string, b: string): boolean => {
    const left = Buffer.from(a)
    const right = Buffer.from(b)
    return left.length === right.length && crypto.timingSafeEqual(left, right)
}

const getBodyRefreshToken = (req: Request): string | null => {
    const value = (req.body as { refreshToken?: unknown } | undefined)
        ?.refreshToken
    return typeof value === 'string' && value.length > 0 ? value : null
}

export const refreshAccessToken = async (req: Request, res: Response) => {
    // Two disjoint flows (audit #1, CWE-522):
    // - CLI: presents the refresh token in the request body (no cookie jar)
    //   and already owns the token value — rotated tokens go back in the body.
    // - Browser: credentials live in httpOnly cookies only. Cookies are
    //   rotated and the response carries metadata, never token values, so an
    //   XSS payload on the Studio origin cannot read a long-lived token out
    //   of the response body.
    const bodyRefreshToken = getBodyRefreshToken(req)
    const cookieRefreshToken =
        typeof req.cookies?.refreshToken === 'string'
            ? req.cookies.refreshToken
            : null
    const refreshToken = bodyRefreshToken ?? cookieRefreshToken

    if (!refreshToken) {
        throw new UnauthorizedError('Refresh token required')
    }

    const tokenHash = hashToken(refreshToken)
    const storedToken = await findRefreshToken(tokenHash)

    if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedError('Invalid refresh token')
    }

    // Replay of an already-rotated token: the token leaked at some point,
    // so nothing in its rotation family can be trusted (rescan hardening,
    // CWE-522 — family revocation on reuse).
    if (storedToken.revokedAt) {
        await revokeRefreshTokenFamily(storedToken.familyId)
        throw new UnauthorizedError('Invalid refresh token')
    }

    // CLI sessions are bound to the device that logged in: the token is only
    // redeemable together with the secret that device generated, and never
    // from a cookie. A mismatch means the token was copied elsewhere, so its
    // family is revoked like any other replay (CWE-613).
    if (storedToken.deviceHash) {
        const deviceSecret = getBodyDeviceSecret(req)
        if (
            !bodyRefreshToken ||
            !deviceSecret ||
            !isSameHash(hashToken(deviceSecret), storedToken.deviceHash)
        ) {
            await revokeRefreshTokenFamily(storedToken.familyId)
            logger.warn(
                { userId: storedToken.userId, reason: 'device_mismatch' },
                'CLI refresh refused'
            )
            throw new UnauthorizedError('Invalid refresh token')
        }
    }

    try {
        const decoded = verifyJwtToken(refreshToken, { type: 'refresh' })

        // The scope and the device binding travel together: a token that has
        // one without the other was not issued by the CLI exchange.
        if ((decoded.scope === 'cli') !== Boolean(storedToken.deviceHash)) {
            throw new UnauthorizedError('Invalid refresh token')
        }

        const newTokens = generateTokens({
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
            ...(decoded.scope ? { scope: decoded.scope } : {}),
        })

        await revokeRefreshToken(tokenHash)

        const newRefreshTokenHash = hashToken(newTokens.refreshToken)

        const rawRefresh = jwt.decode(newTokens.refreshToken) as {
            exp?: number
        } | null
        const refreshExpSec = rawRefresh?.exp
        const refreshExpMs =
            typeof refreshExpSec === 'number' ? refreshExpSec * 1000 : null

        if (!refreshExpMs) {
            throw new UnauthorizedError('Invalid refresh token')
        }

        await storeRefreshToken(
            decoded.userId,
            newRefreshTokenHash,
            new Date(refreshExpMs),
            // Successor stays in the same rotation family so a later replay
            // of the presented token revokes this one too.
            storedToken.familyId,
            storedToken.deviceHash ?? null
        )

        const accessExpiresAt = (() => {
            const rawAccess = jwt.decode(newTokens.accessToken) as {
                exp?: number
            } | null
            const accessExpSec = rawAccess?.exp
            return typeof accessExpSec === 'number' ? accessExpSec * 1000 : null
        })()
        const accessExpiresInSeconds = (() => {
            const rawAccess = jwt.decode(newTokens.accessToken) as {
                exp?: number
            } | null
            const accessExpSec = rawAccess?.exp
            return typeof accessExpSec === 'number'
                ? Math.max(0, accessExpSec - Math.floor(Date.now() / 1000))
                : null
        })()

        if (bodyRefreshToken) {
            // CLI flow — keep the body-in/body-out contract `blend-studio` relies on.
            res.json({
                success: true,
                data: {
                    accessToken: newTokens.accessToken,
                    expiresAt: accessExpiresAt,
                    expiresInSeconds: accessExpiresInSeconds,
                    // Return new refresh token so CLI can keep refreshing.
                    refreshToken: newTokens.refreshToken,
                    refreshExpiresAt: refreshExpMs,
                },
            })
            return
        }

        // Browser flow — rotate cookies, return metadata only.
        res.cookie('refreshToken', newTokens.refreshToken, {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: cookieSameSite,
            maxAge: REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
            path: '/api',
        })

        res.cookie('accessToken', newTokens.accessToken, {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: cookieSameSite,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/api',
        })

        res.json({
            success: true,
            data: {
                expiresAt: accessExpiresAt,
                expiresInSeconds: accessExpiresInSeconds,
                refreshExpiresAt: refreshExpMs,
            },
        })
    } catch {
        await revokeRefreshToken(tokenHash)
        throw new UnauthorizedError('Invalid refresh token')
    }
}

export const logout = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken

    if (refreshToken) {
        const tokenHash = hashToken(refreshToken)
        await revokeRefreshToken(tokenHash)

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: cookieSameSite,
            path: '/api/auth',
        })
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: env.NODE_ENV === 'production',
            sameSite: cookieSameSite,
            path: '/api',
        })
    }

    res.clearCookie('accessToken', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: cookieSameSite,
        path: '/api',
    })

    res.json({ success: true, message: 'Logged out successfully' })
}

export const logoutAllDevices = async (req: Request, res: Response) => {
    const userId = (req as any).user?.id

    if (userId) {
        await revokeAllUserRefreshTokens(userId)
    }

    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: cookieSameSite,
        path: '/api/auth',
    })
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: cookieSameSite,
        path: '/api',
    })

    res.clearCookie('accessToken', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: cookieSameSite,
        path: '/api',
    })

    res.json({ success: true, message: 'Logged out from all devices' })
}

const getTokenExpiry = (token: string) => {
    const exp = (jwt.decode(token) as { exp?: number } | null)?.exp
    if (typeof exp !== 'number') {
        return { expiresAt: null, expiresInSeconds: null }
    }
    return {
        expiresAt: exp * 1000,
        expiresInSeconds: Math.max(0, exp - Math.floor(Date.now() / 1000)),
    }
}

/**
 * Step 1 of `blend-studio login --token`: Studio's "CLI token" dialog.
 *
 * Only a browser login session may call this (`requireSession`), and it returns
 * only a `cli_export` JWT with TTL `JWT_CLI_EXPORT_EXPIRES_IN` (default 10
 * minutes). No access or refresh token is issued or returned here, and a
 * `cli_export` token, an API key or a CLI session cannot obtain another one
 * (CWE-613).
 */
export const getCliAccessToken = async (req: Request, res: Response) => {
    const user = req.user

    if (!user?.id || !user?.email) {
        throw new UnauthorizedError('User not authenticated')
    }

    const token = generateCliExportToken({
        userId: user.id,
        email: user.email,
        role: user.role,
    })

    res.setHeader(
        'Cache-Control',
        'no-store, no-cache, must-revalidate, private'
    )
    res.setHeader('Pragma', 'no-cache')
    res.json({
        success: true,
        data: {
            token,
            ...getTokenExpiry(token),
            tokenType: 'cli_export' as const,
        },
    })
}

/**
 * CLI versions up to 0.1.5 exchange their token at `/auth/cli-token`. That
 * endpoint no longer accepts one, so tell them what to do instead of answering
 * with a bare "invalid token type". The token is only decoded to pick the
 * message; nothing is trusted from it.
 */
export const rejectLegacyCliExchange = (
    req: Request,
    _res: Response,
    next: (error?: unknown) => void
) => {
    const claims = jwt.decode(getRequestToken(req) ?? '')
    if (
        claims &&
        typeof claims === 'object' &&
        (claims as { type?: unknown }).type === 'cli_export'
    ) {
        next(
            new UnauthorizedError(
                'This blend-studio CLI version can no longer log in. Update it (npm i -D blend-studio@latest) and run `blend-studio login` again.'
            )
        )
        return
    }
    next()
}

/**
 * Step 2 of `blend-studio login --token`: the CLI trades its `cli_export` token
 * for a session of its own. This is the only place one can be exchanged, and
 * `authenticate` rejects the token everywhere once it has been.
 *
 * - The token must arrive in the Authorization header, each one works once,
 *   and requests from a browser page (`Origin` header) are refused.
 * - The CLI sends a `deviceSecret` it generated and keeps on disk. Only its
 *   SHA-256 is stored, on the refresh token; `/auth/refresh` demands the secret
 *   again, so a refresh token copied off the machine cannot be redeemed.
 * - The issued tokens carry `scope: cli`: they work for API calls but not for
 *   `requireSession` routes, so a CLI session cannot mint API keys or another
 *   `cli_export` token.
 *
 * **Known limit:** a script running on the Studio origin (XSS) can still mint
 * a `cli_export` token, send it to a machine it controls and exchange it there
 * with its own device secret. Anything the signed-in user can authorize, such
 * a script can authorize too.
 */
export const exchangeCliToken = async (req: Request, res: Response) => {
    if (req.headers.origin) {
        throw new ForbiddenError('CLI tokens can only be exchanged by the CLI')
    }

    const authHeader = req.headers.authorization
    const presentedToken = authHeader?.startsWith('Bearer ')
        ? authHeader.substring(7)
        : ''
    const presented = verifyJwtToken(presentedToken, { type: 'cli_export' })

    const deviceSecret = getBodyDeviceSecret(req)
    if (!deviceSecret) {
        throw new ValidationError(
            `deviceSecret must be a string of ${DEVICE_SECRET_MIN_LENGTH} to ${DEVICE_SECRET_MAX_LENGTH} characters`
        )
    }

    const user = await findUserById(presented.userId)
    if (!user || !user.isActive) {
        throw new UnauthorizedError('User is inactive or no longer exists')
    }

    const consumed =
        presented.jti &&
        presented.exp &&
        (await consumeCliExportToken(
            presented.jti,
            user.id,
            new Date(presented.exp * 1000)
        ))
    if (!consumed) {
        logger.warn({ userId: user.id }, 'CLI token exchange refused')
        throw new UnauthorizedError(
            'This CLI token was already used. Generate a new one in Studio.'
        )
    }

    const tokens = generateTokens({
        userId: user.id,
        email: user.email,
        role: user.role,
        scope: 'cli',
    })
    const access = getTokenExpiry(tokens.accessToken)
    const refresh = getTokenExpiry(tokens.refreshToken)
    if (refresh.expiresAt === null) {
        throw new Error('Refresh token was issued without an expiry')
    }

    // Persist refresh token so `/api/auth/refresh` can validate it.
    await storeRefreshToken(
        user.id,
        hashToken(tokens.refreshToken),
        new Date(refresh.expiresAt),
        crypto.randomUUID(),
        hashToken(deviceSecret)
    )

    res.setHeader(
        'Cache-Control',
        'no-store, no-cache, must-revalidate, private'
    )
    res.setHeader('Pragma', 'no-cache')
    res.json({
        success: true,
        data: {
            tokenType: 'access' as const,
            accessToken: tokens.accessToken,
            accessExpiresAt: access.expiresAt,
            accessExpiresInSeconds: access.expiresInSeconds,
            refreshToken: tokens.refreshToken,
            refreshExpiresAt: refresh.expiresAt,
            refreshExpiresInSeconds: refresh.expiresInSeconds,
        },
    })
}

export const getCurrentUser = async (req: Request, res: Response) => {
    const userId = (req as any).user?.id

    if (!userId) {
        throw new UnauthorizedError('User not authenticated')
    }

    const user = await findUserById(userId)

    if (!user) {
        throw new NotFoundError('User')
    }

    const { findUserMemberships } =
        await import('@/domains/users/data-access/user.repository.js')
    const memberships = await findUserMemberships(userId)

    res.json({
        success: true,
        data: {
            user: {
                id: user.id,
                email: user.email,
                displayName: user.displayName,
                photoUrl: user.photoUrl,
                role: user.role,
                isActive: user.isActive,
                organizations: memberships.map((m: any) => ({
                    organizationId: m.organizationId,
                    role: m.role,
                })),
            },
        },
    })
}
