import { Router, type IRouter } from 'express'
import { authenticate, requireSession } from '@/middlewares/auth.js'
import { asyncHandler } from '@/middlewares/errorHandler.js'
import { authLimiter, strictLimiter } from '@/middlewares/rateLimit.js'
import { validate, googleCallbackQuerySchema } from '@/middlewares/validate.js'
import {
    getGoogleAuthUrl,
    startGoogleLogin,
    getCsrfToken,
    googleCallback,
    refreshAccessToken,
    logout,
    logoutAllDevices,
    getCliAccessToken,
    exchangeCliToken,
    rejectLegacyCliExchange,
    getCurrentUser,
} from './auth.controller.js'

const router: IRouter = Router()

/**
 * @openapi
 * /api/v1/auth/google:
 *   get:
 *     summary: Initiate Google OAuth login
 *     description: Returns the Google OAuth URL for authentication
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Google OAuth URL
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *                       description: Google OAuth authorization URL
 */
router.get('/google', asyncHandler(getGoogleAuthUrl))

router.get('/google/start', asyncHandler(startGoogleLogin))

router.get('/csrf', asyncHandler(getCsrfToken))

/**
 * @openapi
 * /api/v1/auth/google/callback:
 *   get:
 *     summary: Google OAuth callback
 *     description: Handles the OAuth callback from Google and creates/logs in the user
 *     tags:
 *       - Authentication
 *     parameters:
 *       - in: query
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *         description: Authorization code from Google
 *     responses:
 *       302:
 *         description: Redirects to frontend with JWT token
 *       400:
 *         description: Missing or invalid authorization code
 */
router.get(
    '/google/callback',
    authLimiter,
    validate({ query: googleCallbackQuerySchema }),
    asyncHandler(googleCallback)
)

/**
 * @openapi
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     description: Uses refresh token to generate a new access token
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: >
 *           Cookie-authenticated browsers get rotated httpOnly cookies and
 *           expiry metadata only (no token values in the body). Non-browser
 *           clients (CLI) that present the refresh token in the request body
 *           receive rotated tokens in the body.
 *       401:
 *         description: Invalid or expired refresh token
 */
router.post('/refresh', authLimiter, asyncHandler(refreshAccessToken))

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout user
 *     description: Revokes the current refresh token
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully logged out
 *       401:
 *         description: Unauthorized
 */
router.post('/logout', authenticate, requireSession, asyncHandler(logout))

/**
 * @openapi
 * /api/v1/auth/logout-all:
 *   post:
 *     summary: Logout from all devices
 *     description: Revokes all refresh tokens for the user
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully logged out from all devices
 *       401:
 *         description: Unauthorized
 */
router.post(
    '/logout-all',
    authenticate,
    requireSession,
    asyncHandler(logoutAllDevices)
)

/**
 * @openapi
 * /api/v1/auth/me:
 *   get:
 *     summary: Get current user profile
 *     description: Returns the authenticated user's information
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         email:
 *                           type: string
 *                         displayName:
 *                           type: string
 *                         photoUrl:
 *                           type: string
 *                         role:
 *                           type: string
 *                         teams:
 *                           type: array
 *       401:
 *         description: Unauthorized - Invalid or missing token
 */
router.get('/me', authenticate, asyncHandler(getCurrentUser))

/**
 * CLI login, step 1: a browser login session mints a short-lived cli_export
 * token. Nothing else is accepted here and nothing long-lived is returned.
 * POST avoids treating this as a cacheable GET.
 */
router.post(
    '/cli-token',
    rejectLegacyCliExchange,
    authenticate,
    requireSession,
    strictLimiter,
    asyncHandler(getCliAccessToken)
)

/**
 * CLI login, step 2: the CLI exchanges that token, once, for a device-bound
 * session of its own. Authenticated by the cli_export token itself.
 */
router.post('/cli-session', strictLimiter, asyncHandler(exchangeCliToken))

export default router
