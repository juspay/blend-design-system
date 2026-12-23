/**
 * Regression tests for the 2026-12-23 security scan. Requests go through the
 * real middleware, routes, services and repositories; only Prisma and Google
 * are stubbed.
 */
import type { Server } from 'node:http'
import express from 'express'
import request from 'supertest'
import { OAuth2Client } from 'google-auth-library'
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest'

vi.mock('@/config/database.js', () => {
    const model = () => ({
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        createMany: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
        deleteMany: vi.fn(),
        count: vi.fn(),
    })
    return {
        prisma: {
            user: model(),
            member: model(),
            apiKey: model(),
            refreshToken: model(),
            consumedCliToken: model(),
            mergeRequest: model(),
            publishRequest: model(),
            branch: model(),
            branchSnapshot: model(),
            organization: model(),
            tokenLock: model(),
            auditLog: model(),
            tag: model(),
        },
    }
})

// The limiters count per IP across the whole file; the refusals tested here
// would trip the login limit and turn later assertions into 429s.
vi.mock('@/middlewares/rateLimit.js', () => {
    const pass = (_req: unknown, _res: unknown, next: () => void) => next()
    return { apiLimiter: pass, authLimiter: pass, strictLimiter: pass }
})

import cookieParser from 'cookie-parser'
import { prisma } from '@/config/database.js'
import { errorHandler } from '@/middlewares/errorHandler.js'
import {
    generateAccessToken,
    generateCliExportToken,
    generateRefreshToken,
    hashToken,
} from '@/domains/auth/domain/auth.service.js'
import authRoutes from '@/domains/auth/entry-points/auth.routes.js'
import apiKeyRoutes from '@/domains/apikeys/entry-points/apikey.routes.js'
import branchRoutes from '@/domains/branches/entry-points/branch.routes.js'
import publishRequestRoutes from '@/domains/branches/entry-points/publish-request.routes.js'
import mergeRequestRoutes from '@/domains/mergerequests/entry-points/merge-request.routes.js'
import organizationRoutes from '@/domains/organizations/entry-points/organization.routes.js'
import tagRoutes from '@/domains/tags/entry-points/tag.routes.js'
import userRoutes from '@/domains/users/entry-points/users.routes.js'

const db = prisma as any

const USER = '11111111-1111-4111-8111-111111111111'
const VICTIM = '22222222-2222-4222-8222-222222222222'
const ORG_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const ORG_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
const API_KEY = `bts_${'a'.repeat(64)}`

const payload = { userId: USER, email: 'user@blend.dev', role: 'viewer' }
const session = () => generateAccessToken(payload)

let user: any
let memberships: Array<{ organizationId: string; orgRole: string }>

const app = express()
app.use(express.json())
app.use(cookieParser())
app.use('/auth', authRoutes)
app.use('/api-keys', apiKeyRoutes)
app.use('/branches', branchRoutes)
app.use('/publish-requests', publishRequestRoutes)
app.use('/merge-requests', mergeRequestRoutes)
app.use('/organizations', organizationRoutes)
app.use('/tags', tagRoutes)
app.use('/users', userRoutes)
app.use(errorHandler)

// One loopback server for the file. `request(app)` opens a new wildcard port
// per request, which can collide with another local process on macOS.
let server: Server

beforeAll(async () => {
    await new Promise<void>((resolve) => {
        server = app.listen(0, '127.0.0.1', resolve)
    })
})

afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
})

const get = (path: string, token = session()) =>
    request(server).get(path).set('Authorization', `Bearer ${token}`)
const post = (path: string, token = session()) =>
    request(server).post(path).set('Authorization', `Bearer ${token}`)

beforeEach(() => {
    user = {
        id: USER,
        email: 'user@blend.dev',
        displayName: 'User',
        googleId: 'google-user',
        systemRole: 'viewer',
        isActive: true,
    }
    memberships = [
        { organizationId: ORG_A, orgRole: 'admin' },
        { organizationId: ORG_B, orgRole: 'editor' },
    ]
    const matching = (where: any) =>
        memberships.filter(
            (m) =>
                !where.organizationId ||
                m.organizationId === where.organizationId
        )

    db.user.findUnique.mockImplementation(async ({ where }: any) =>
        where.id === user.id ||
        where.email === user.email ||
        (where.googleId && where.googleId === user.googleId)
            ? user
            : null
    )
    db.user.update.mockImplementation(async () => user)
    db.member.findUnique.mockImplementation(async ({ where }: any) => {
        const { organizationId } = where.organizationId_userId
        return matching({ organizationId })[0] ?? null
    })
    db.member.findFirst.mockImplementation(
        async ({ where }: any) => matching(where)[0] ?? null
    )
    db.member.findMany.mockImplementation(async ({ where }: any) =>
        matching(where)
    )
    const key = { id: 'key-1', organizationId: ORG_B, userId: USER }
    db.apiKey.findUnique.mockResolvedValue(key)
    db.apiKey.create.mockImplementation(async ({ data }: any) => ({
        id: 'key-2',
        ...data,
    }))
    for (const model of ['mergeRequest', 'publishRequest', 'branch']) {
        db[model].findMany.mockResolvedValue([])
    }
    db.organization.findMany.mockResolvedValue([])
    db.organization.findUnique.mockResolvedValue(null)
    db.auditLog.findMany.mockResolvedValue([])
    db.auditLog.create.mockResolvedValue({})
    db.tag.findMany.mockResolvedValue([])
    db.tokenLock.findMany.mockResolvedValue([])
    db.user.findMany.mockResolvedValue([])
    db.user.count.mockResolvedValue(0)

    const spent = new Set<string>()
    db.consumedCliToken.createMany.mockImplementation(async ({ data }: any) => {
        const isNew = !spent.has(data[0].jti)
        spent.add(data[0].jti)
        return { count: isNew ? 1 : 0 }
    })
    db.consumedCliToken.findUnique.mockImplementation(async ({ where }: any) =>
        spent.has(where.jti) ? { jti: where.jti } : null
    )
})

describe('CLI login (CWE-613)', () => {
    const DEVICE = 'device-secret-'.repeat(3)
    const OTHER_DEVICE = 'another-device-'.repeat(3)

    // refresh_tokens, keyed by token hash.
    let stored: Map<string, any>

    beforeEach(() => {
        stored = new Map()
        db.refreshToken.create.mockImplementation(async ({ data }: any) => {
            stored.set(data.tokenHash, { revokedAt: null, ...data })
            return data
        })
        db.refreshToken.findUnique.mockImplementation(
            async ({ where }: any) => stored.get(where.tokenHash) ?? null
        )
        db.refreshToken.updateMany.mockImplementation(
            async ({ where }: any) => {
                let count = 0
                for (const row of stored.values()) {
                    const matches =
                        (!where.tokenHash ||
                            row.tokenHash === where.tokenHash) &&
                        (!where.familyId || row.familyId === where.familyId)
                    if (matches && !row.revokedAt) {
                        row.revokedAt = new Date()
                        count += 1
                    }
                }
                return { count }
            }
        )
    })

    const exchange = (
        cliToken: string,
        body: object = { deviceSecret: DEVICE }
    ) => post('/auth/cli-session', cliToken).send(body)
    const refresh = (body: object) =>
        request(server).post('/auth/refresh').send(body)
    const login = async () => {
        const { body } = await exchange(generateCliExportToken(payload)).expect(
            200
        )
        return body.data as { accessToken: string; refreshToken: string }
    }

    describe('POST /auth/cli-token', () => {
        it('gives a browser session only the short-lived token', async () => {
            const { body } = await post('/auth/cli-token').expect(200)

            expect(Object.keys(body.data).sort()).toEqual([
                'expiresAt',
                'expiresInSeconds',
                'token',
                'tokenType',
            ])
            expect(body.data.tokenType).toBe('cli_export')
            expect(db.refreshToken.create).not.toHaveBeenCalled()
        })

        it('never issues session tokens, whatever is presented', async () => {
            const cliSession = await login()
            db.refreshToken.create.mockClear()

            const attempts = [
                generateCliExportToken(payload),
                cliSession.accessToken,
                cliSession.refreshToken,
                API_KEY,
            ]
            for (const token of attempts) {
                const { status, body } = await post('/auth/cli-token', token)
                expect([401, 403]).toContain(status)
                expect(body.data).toBeUndefined()
            }
            expect(db.refreshToken.create).not.toHaveBeenCalled()
        })

        it('tells CLI versions that exchange here to update', async () => {
            const { body } = await post(
                '/auth/cli-token',
                generateCliExportToken(payload)
            ).expect(401)
            expect(body.error.message).toMatch(/update/i)
        })

        it('mints distinct tokens within the same second', async () => {
            expect(generateCliExportToken(payload)).not.toBe(
                generateCliExportToken(payload)
            )
        })
    })

    describe('POST /auth/cli-session', () => {
        it('exchanges a CLI token once for a device-bound CLI session', async () => {
            const minted = await post('/auth/cli-token').expect(200)
            const cliToken = minted.body.data.token

            const { body } = await exchange(cliToken).expect(200)
            // Fields read by packages/cli/src/commands/login.ts
            expect(body.data).toMatchObject({
                accessToken: expect.any(String),
                accessExpiresAt: expect.any(Number),
                accessExpiresInSeconds: expect.any(Number),
                refreshToken: expect.any(String),
            })
            await get('/auth/me', body.data.accessToken).expect(200)

            const [row] = [...stored.values()]
            expect(row.deviceHash).toMatch(/^[0-9a-f]{64}$/)
            expect(JSON.stringify(row)).not.toContain(DEVICE)

            await exchange(cliToken).expect(401)
            expect(stored.size).toBe(1)
        })

        it('refuses the loser of two concurrent exchanges', async () => {
            const cliToken = generateCliExportToken(payload)
            const results = await Promise.all([
                exchange(cliToken),
                exchange(cliToken, { deviceSecret: OTHER_DEVICE }),
            ])
            expect(results.map((r) => r.status).sort()).toEqual([200, 401])
            expect(stored.size).toBe(1)
        })

        it.each([undefined, '', 'short', 42, 'x'.repeat(257)])(
            'requires a device secret (%s)',
            async (deviceSecret) => {
                const cliToken = generateCliExportToken(payload)
                await exchange(cliToken, { deviceSecret }).expect(400)
                // A rejected request must not burn the token.
                await exchange(cliToken).expect(200)
            }
        )

        it('accepts only a cli_export token, and only in the header', async () => {
            const cliSession = await login()
            stored.clear()

            await exchange(session()).expect(401)
            await exchange(cliSession.accessToken).expect(401)
            await exchange(cliSession.refreshToken).expect(401)
            await exchange(API_KEY).expect(401)
            await request(server)
                .post('/auth/cli-session')
                .set('Cookie', `accessToken=${generateCliExportToken(payload)}`)
                .send({ deviceSecret: DEVICE })
                .expect(401)
            expect(stored.size).toBe(0)
        })

        it('refuses requests made from a browser page', async () => {
            const cliToken = generateCliExportToken(payload)
            await exchange(cliToken)
                .set('Origin', 'https://studio.example')
                .expect(403)
            expect(stored.size).toBe(0)
            await exchange(cliToken).expect(200)
        })

        it('refuses deactivated users without burning the token', async () => {
            user.isActive = false
            await exchange(generateCliExportToken(payload)).expect(401)
            expect(db.consumedCliToken.createMany).not.toHaveBeenCalled()
        })
    })

    describe('CLI session', () => {
        it('cannot mint credentials or act on the account', async () => {
            const { accessToken } = await login()

            await post('/auth/cli-token', accessToken).expect(403)
            await post('/api-keys', accessToken)
                .send({ name: 'ci', organizationId: ORG_A })
                .expect(403)
            await post('/auth/logout-all', accessToken).expect(403)
            // Ordinary API calls still work.
            await get('/branches', accessToken).expect(200)
        })

        it('refreshes only together with its device secret', async () => {
            const first = await login()

            const { body } = await refresh({
                refreshToken: first.refreshToken,
                deviceSecret: DEVICE,
            }).expect(200)
            expect(body.data.refreshToken).not.toBe(first.refreshToken)

            // The rotated session is still a device-bound CLI session.
            await post('/auth/cli-token', body.data.accessToken).expect(403)
            await refresh({ refreshToken: body.data.refreshToken }).expect(401)
        })

        it.each([
            ['no secret', {}],
            ['another device', { deviceSecret: OTHER_DEVICE }],
            ['a malformed secret', { deviceSecret: ['x'] }],
        ])('revokes a refresh token presented with %s', async (_, extra) => {
            const { refreshToken } = await login()

            await refresh({ refreshToken, ...extra }).expect(401)
            // A copied token is a leaked token: the real device is signed out.
            await refresh({ refreshToken, deviceSecret: DEVICE }).expect(401)
            expect(db.refreshToken.create).toHaveBeenCalledTimes(1)
        })

        it('is not redeemable from a cookie', async () => {
            const { refreshToken } = await login()
            await request(server)
                .post('/auth/refresh')
                .set('Cookie', `refreshToken=${refreshToken}`)
                .send({ deviceSecret: DEVICE })
                .expect(401)
        })
    })

    describe('other sessions', () => {
        const storeUnbound = (refreshToken: string) => {
            const tokenHash = hashToken(refreshToken)
            stored.set(tokenHash, {
                tokenHash,
                userId: USER,
                familyId: 'family-1',
                expiresAt: new Date(Date.now() + 60_000),
                revokedAt: null,
                deviceHash: null,
            })
        }

        it('keeps refreshing browser and pre-existing CLI sessions without a secret', async () => {
            const refreshToken = generateRefreshToken(payload)
            storeUnbound(refreshToken)

            const { body } = await refresh({ refreshToken }).expect(200)
            const [, successor] = [...stored.values()]
            expect(successor.deviceHash).toBeNull()
            // Not a CLI session: it can still use session routes.
            await post('/auth/cli-token', body.data.accessToken).expect(200)
        })

        it('refuses a CLI-scoped refresh token that has no device binding', async () => {
            const refreshToken = generateRefreshToken({
                ...payload,
                scope: 'cli',
            })
            storeUnbound(refreshToken)
            await refresh({ refreshToken }).expect(401)
        })

        it('accepts a CLI token as a session only until it is exchanged', async () => {
            const cliToken = generateCliExportToken(payload)
            // BLEND_STUDIO_API_TOKEN sends the pasted token without exchanging it.
            await get('/auth/me', cliToken).expect(200)
            await get('/branches', cliToken).expect(200)

            await exchange(cliToken).expect(200)
            await get('/auth/me', cliToken).expect(401)
            await get('/branches', cliToken).expect(401)
        })
    })
})

describe('list filters and limits (CWE-639, CWE-400)', () => {
    it("rejects listing another user's merge requests", async () => {
        await get(`/merge-requests?requestedBy=${VICTIM}`).expect(403)
        expect(db.mergeRequest.findMany).not.toHaveBeenCalled()
    })

    it.each([
        '/merge-requests?requestedBy[not]=x',
        '/merge-requests?cursor[not]=x',
        '/branches?createdBy[not]=x',
        '/publish-requests?requestedBy[not]=x',
        '/tags?search[not]=x',
        `/organizations/${ORG_A}/audit-logs?actorId[not]=x`,
    ])('rejects operator objects: %s', async (path) => {
        await get(path).expect(400)
    })

    it('scopes a personal listing to the caller', async () => {
        await get('/merge-requests').expect(200)
        await get(`/merge-requests?requestedBy=${USER}`).expect(200)
        for (const [args] of db.mergeRequest.findMany.mock.calls) {
            expect(args.where).toEqual({ requestedBy: USER })
        }
    })

    it('lets members filter by requester inside their organization', async () => {
        await get(
            `/merge-requests?organizationId=${ORG_A}&requestedBy=${VICTIM}`
        ).expect(200)
        expect(db.mergeRequest.findMany.mock.calls[0][0].where).toEqual({
            organizationId: ORG_A,
            requestedBy: VICTIM,
        })
    })

    it('ignores empty enum filters as before', async () => {
        await get('/branches?status=&visibility=').expect(200)
        await get('/merge-requests?status=').expect(200)
    })

    it.each([
        ['mergeRequest', '/merge-requests', 21],
        ['branch', '/branches', 21],
        ['publishRequest', `/publish-requests?requestedBy=${USER}`, 21],
        ['auditLog', `/organizations/${ORG_A}/audit-logs`, 51],
        ['organization', '/organizations', 21],
        ['tag', '/tags', 100],
        ['user', '/users', 20],
    ])('clamps %s page size', async (model, path, defaultTake) => {
        user.systemRole = 'admin'
        const join = path.includes('?') ? '&' : '?'
        const extra = model === 'tag' || model === 'user' ? 0 : 1

        await get(path).expect(200)
        await get(`${path}${join}limit=100000000`).expect(200)
        await get(`${path}${join}limit=-1`).expect(200)
        await get(`${path}${join}limit=abc`).expect(200)

        const takes = db[model].findMany.mock.calls.map(([a]: any) => a.take)
        expect(takes).toEqual([
            defaultTake,
            100 + extra,
            1 + extra,
            defaultTake,
        ])
    })
})

describe('hostile brand config keys (CWE-1321)', () => {
    const branch = {
        id: 'branch-1',
        organizationId: ORG_A,
        createdBy: USER,
        visibility: 'private',
        tokenConfig: {},
        tags: [],
    }
    const hostile = [
        '{"colors":{"__proto__":{"a":"b"}}}',
        '{"componentOverrides":{"BUTTONV2":{"colors":{"constructor":{"a":"b"}}}}}',
    ]

    it.each(hostile)('are never stored: %s', async (tokenConfig) => {
        db.branch.findUnique.mockResolvedValue(branch)
        db.branch.findFirst.mockResolvedValue(branch)
        const send = (method: 'post' | 'patch', path: string, body: string) =>
            (method === 'post'
                ? request(server).post(path)
                : request(server).patch(path)
            )
                .set('Authorization', `Bearer ${session()}`)
                .set('Content-Type', 'application/json')
                .send(body)

        await send(
            'post',
            '/branches',
            `{"branchSlug":"x","name":"x","tokenConfig":${tokenConfig}}`
        ).expect(400)
        await send(
            'patch',
            '/branches/branch-1',
            `{"tokenConfig":${tokenConfig}}`
        ).expect(400)
        await send(
            'post',
            '/branches/branch-1/snapshots',
            `{"tokenConfig":${tokenConfig}}`
        ).expect(400)

        expect(db.branch.create).not.toHaveBeenCalled()
        expect(db.branch.update).not.toHaveBeenCalled()
        expect(db.branchSnapshot.create).not.toHaveBeenCalled()
    })
})

describe('Google login account matching (CWE-287)', () => {
    const login = async (claims: Record<string, unknown>) => {
        vi.spyOn(OAuth2Client.prototype, 'getToken').mockImplementation(
            async () => ({ tokens: { id_token: 'id-token' } }) as any
        )
        vi.spyOn(OAuth2Client.prototype, 'verifyIdToken').mockImplementation(
            async () => ({ getPayload: () => claims }) as any
        )
        const response = await request(server)
            .get('/auth/google/callback?code=c&state=s')
            .set('Cookie', 'oauthState=s')
            .expect(302)
        return response.headers.location
    }

    it('logs a known Google identity in regardless of email claims', async () => {
        expect(
            await login({ sub: 'google-user', email: 'new@blend.dev' })
        ).toContain('/auth-callback')
    })

    it('refuses to match an account by unverified email', async () => {
        user.googleId = null
        expect(
            await login({
                sub: 'attacker',
                email: user.email,
                email_verified: false,
            })
        ).toContain('error=email_not_verified')
        expect(db.refreshToken.create).not.toHaveBeenCalled()
    })

    it('refuses a verified email whose account has another identity', async () => {
        expect(
            await login({
                sub: 'attacker',
                email: user.email,
                email_verified: true,
            })
        ).toContain('error=account_conflict')
        expect(db.refreshToken.create).not.toHaveBeenCalled()
    })

    it('links a verified email to an account without an identity', async () => {
        user.googleId = null
        db.user.updateMany.mockResolvedValue({ count: 1 })
        expect(
            await login({
                sub: 'first-login',
                email: user.email,
                email_verified: true,
            })
        ).toContain('/auth-callback')
        expect(db.user.updateMany).toHaveBeenCalledWith({
            where: { id: USER, googleId: null },
            data: { googleId: 'first-login' },
        })
    })

    it('refuses deactivated users', async () => {
        user.isActive = false
        expect(
            await login({ sub: 'google-user', email: user.email })
        ).toContain('error=account_inactive')
        expect(db.refreshToken.create).not.toHaveBeenCalled()
    })
})

describe('API key organization scope (CWE-863)', () => {
    const branchIn = (
        organizationId: string | null,
        visibility = 'private'
    ) => {
        const branch = {
            id: 'branch-1',
            organizationId,
            createdBy: USER,
            visibility,
            tokenConfig: {},
            tags: [],
        }
        db.branch.findUnique.mockResolvedValue(branch)
        db.branch.findFirst.mockResolvedValue(branch)
        db.branch.update.mockResolvedValue(branch)
    }

    it("uses the key's organization, not the owner's first membership", async () => {
        await get('/merge-requests', API_KEY).expect(200)
        await get(`/publish-requests?requestedBy=${USER}`, API_KEY).expect(200)
        for (const model of ['mergeRequest', 'publishRequest']) {
            expect(
                db[model].findMany.mock.calls[0][0].where.organizationId
            ).toBe(ORG_B)
        }
    })

    it("cannot reach the owner's other organizations", async () => {
        for (const path of [
            `/merge-requests?organizationId=${ORG_A}`,
            `/publish-requests?organizationId=${ORG_A}`,
            `/branches?organizationId=${ORG_A}`,
            `/organizations/${ORG_A}`,
            `/organizations/${ORG_A}/members`,
        ]) {
            db.organization.findUnique.mockResolvedValue({ id: ORG_A })
            await get(path, API_KEY).expect(403)
        }
    })

    it('lists only public branches and those of its organization', async () => {
        await get('/branches', API_KEY).expect(200)
        expect(db.branch.findMany.mock.calls[0][0].where.AND[0].OR).toEqual([
            { visibility: 'public' },
            { organizationId: { in: [ORG_B] } },
        ])
    })

    it.each([ORG_A, null])(
        'cannot use ownership of a branch in %s',
        async (organizationId) => {
            branchIn(organizationId)
            await get('/branches/branch-1', API_KEY).expect(404)
            await get('/branches/branch-1').expect(200)
        }
    )

    it('can read but not modify a public branch elsewhere', async () => {
        branchIn(ORG_A, 'public')
        const auth = { Authorization: `Bearer ${API_KEY}` }
        await get('/branches/branch-1', API_KEY).expect(200)
        await request(server)
            .patch('/branches/branch-1')
            .set(auth)
            .send({ name: 'x' })
            .expect(404)
        await request(server).delete('/branches/branch-1').set(auth).expect(404)
        await post('/branches/branch-1/publish', API_KEY)
            .send({ version: '1.0.0' })
            .expect(404)
        await post('/branches/branch-1/snapshots', API_KEY).send({}).expect(404)
        expect(db.branch.update).not.toHaveBeenCalled()
    })

    it('can modify a branch in its own organization', async () => {
        branchIn(ORG_B)
        await request(server)
            .patch('/branches/branch-1')
            .set('Authorization', `Bearer ${API_KEY}`)
            .send({ name: 'x' })
            .expect(200)
    })

    it('does not inherit the system admin role', async () => {
        user.systemRole = 'admin'
        await get('/users', API_KEY).expect(403)
        await get('/users').expect(200)
    })

    it("cannot act on its owner's account", async () => {
        const auth = { Authorization: `Bearer ${API_KEY}` }
        await post('/auth/logout', API_KEY).expect(403)
        await post('/auth/logout-all', API_KEY).expect(403)
        await get(`/users/${USER}`, API_KEY).expect(403)
        await request(server)
            .patch(`/users/${USER}`)
            .set(auth)
            .send({ displayName: 'x' })
            .expect(403)
        expect(db.refreshToken.updateMany).not.toHaveBeenCalled()
        expect(db.user.update).not.toHaveBeenCalled()

        await get('/auth/me', API_KEY).expect(200)
        await get(`/users/${USER}`).expect(200)
        await post('/auth/logout-all').expect(200)
    })

    it('stops working once its owner leaves the organization', async () => {
        memberships = [{ organizationId: ORG_A, orgRole: 'admin' }]
        await get('/merge-requests', API_KEY).expect(401)
    })

    it('does not leak its scope into concurrent sessions', async () => {
        await Promise.all([
            get('/branches', API_KEY).expect(200),
            get(`/branches?organizationId=${ORG_A}`).expect(200),
            get('/branches', API_KEY).expect(200),
            get(`/branches?organizationId=${ORG_A}`).expect(200),
        ])
    })

    it('can only be created by editors and admins with a full session', async () => {
        const create = (token: string, organizationId = ORG_A) =>
            post('/api-keys', token).send({ name: 'ci', organizationId })

        await create(API_KEY, ORG_B).expect(403)
        await create(generateCliExportToken(payload)).expect(403)
        await create(session()).expect(201)
        memberships[0].orgRole = 'viewer'
        await create(session()).expect(403)
    })
})
