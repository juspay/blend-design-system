/**
 * Calls every backend route with an API key from another organization (CWE-863).
 *
 * The API key scope only protects routes that consult it, so this walks the
 * routers themselves: a new route fails here until it rejects the key or is
 * listed in OPEN_ROUTES with a reason. See `middlewares/authScope.ts`.
 */
import { readdirSync } from 'node:fs'
import type { Server } from 'node:http'
import { join } from 'node:path'
import cookieParser from 'cookie-parser'
import express, { type IRouter } from 'express'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const USER = '11111111-1111-4111-8111-111111111111'
const COLLEAGUE = '22222222-2222-4222-8222-222222222222'
const KEY_ORG = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
const OTHER_ORG = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const RESOURCE = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
const API_KEY = `bts_${'a'.repeat(64)}`

// Every query finds a resource in `organizationId`, so a refusal can only come
// from authorization, never from missing data.
const db = vi.hoisted(() => ({
    organizationId: null as string | null,
    requestedBy: '',
    writes: [] as string[],
}))

vi.mock('@/config/database.js', () => {
    const find = (model: string, where: any) => {
        if (model === 'consumedCliToken') return null
        if (model === 'user') {
            return {
                id: USER,
                email: 'u@b.dev',
                systemRole: 'admin',
                isActive: true,
            }
        }
        if (model === 'member') {
            const organizationId =
                where?.organizationId_userId?.organizationId ??
                where?.organizationId ??
                OTHER_ORG
            return { organizationId, userId: USER, orgRole: 'admin' }
        }
        if (model === 'apiKey') {
            return { id: 'key', organizationId: KEY_ORG, userId: USER }
        }
        return {
            id: typeof where?.id === 'string' ? where.id : RESOURCE,
            organizationId: db.organizationId,
            createdBy: USER,
            requestedBy: db.requestedBy,
            branchId: RESOURCE,
            sourceBranchId: RESOURCE,
            targetBranchId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
            visibility: 'private',
            status: 'pending',
            tokenConfig: {},
            parsedConfig: {},
            tags: [],
        }
    }
    const prisma: any = new Proxy(
        {},
        {
            get: (_target, model: string) => {
                if (model === '$transaction') {
                    return (work: any) =>
                        typeof work === 'function'
                            ? work(prisma)
                            : Promise.all(work)
                }
                return new Proxy(
                    {},
                    {
                        get: (_model, method: string) => async (args: any) => {
                            const found = find(model, args?.where)
                            if (method === 'findMany') return [found]
                            if (method.startsWith('find')) return found
                            if (method === 'count') return 0
                            if (model !== 'apiKey') {
                                db.writes.push(`${model}.${method}`)
                            }
                            return method.endsWith('Many')
                                ? { count: 1 }
                                : found
                        },
                    }
                )
            },
        }
    )
    return { prisma }
})

vi.mock('@/middlewares/rateLimit.js', () => {
    const pass = (_req: unknown, _res: unknown, next: () => void) => next()
    return { apiLimiter: pass, authLimiter: pass, strictLimiter: pass }
})

import { generateAccessToken } from '@/domains/auth/domain/auth.service.js'
import { errorHandler } from '@/middlewares/errorHandler.js'

// Mount paths from server.ts, by route file.
const MOUNTS: Record<string, string> = {
    'apikey.routes.ts': '/api-keys',
    'auth.routes.ts': '/auth',
    'branch.routes.ts': '/branches',
    'google-fonts.routes.ts': '/google-fonts',
    'lock.routes.ts': '/organizations',
    'merge-request.routes.ts': '/merge-requests',
    'organization.routes.ts': '/organizations',
    'publish-request.routes.ts': '/publish-requests',
    'tag.routes.ts': '/tags',
    'token.routes.ts': '',
    'users.routes.ts': '/users',
}

/** Routes that expose nothing belonging to an organization or an account. */
const OPEN_ROUTES: Record<string, string> = {
    'GET /auth/google': 'public login step',
    'GET /auth/google/start': 'public login step',
    'GET /auth/csrf': 'public login step',
    'GET /auth/google/callback': 'public login step',
    'POST /auth/refresh': 'authenticates by refresh token, not by API key',
    'POST /auth/cli-session':
        'authenticates by cli_export token, not by API key',
    'GET /auth/me': 'identifies the credential',
    'GET /google-fonts': 'public catalog',
    'GET /tags': 'tag names are global',
    'POST /tags': 'tag names are global',
    'POST /organizations/onboarding':
        'only for users without a membership, which every key owner has',
}

// Valid input, so that requests get past validation to authorization.
const BODIES: Record<string, object> = {
    'POST /api-keys': { name: 'ci', organizationId: OTHER_ORG },
    'POST /branches': {
        branchSlug: 'x',
        name: 'x',
        organizationId: OTHER_ORG,
    },
    'POST /branches/:branchId/fork': { name: 'x' },
    'POST /branches/:branchId/publish': { version: '1.0.0' },
    'POST /merge-requests': {
        sourceBranchId: RESOURCE,
        targetBranchId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
        title: 'x',
    },
    'POST /organizations': { name: 'x', slug: 'x' },
    'POST /organizations/:id/members': { userId: COLLEAGUE },
    'PATCH /organizations/:id/members/:userId/role': { role: 'viewer' },
    'POST /organizations/:organizationId/locks': { tokenPath: 'colors.x' },
}

const routeFiles = readdirSync(join(__dirname, '../domains'), {
    recursive: true,
    encoding: 'utf8',
}).filter((file) => file.endsWith('.routes.ts'))

const app = express()
app.use(express.json())
app.use(cookieParser())

const routes: string[] = []
for (const file of routeFiles) {
    const name = file.split('/').pop()!
    const mount = MOUNTS[name]
    if (mount === undefined) throw new Error(`Add ${name} to MOUNTS`)

    const router: IRouter = (await import(`../domains/${file}`)).default
    app.use(mount || '/', router)
    for (const { route } of router.stack as any[]) {
        if (!route) continue
        const path = `${mount}${route.path}`.replace(/\/$/, '')
        for (const method of Object.keys(route.methods)) {
            routes.push(`${method.toUpperCase()} ${path}`)
        }
    }
}
app.use(errorHandler)

let server: Server
beforeAll(async () => {
    await new Promise<void>((resolve) => {
        server = app.listen(0, '127.0.0.1', resolve)
    })
})
afterAll(async () => {
    await new Promise((resolve) => server.close(resolve))
})

const call = async (route: string, token: string) => {
    const [method, path] = route.split(' ')
    const url = path.replace(/:(\w+)/g, (_match, param: string) => {
        if (param === 'userId') return COLLEAGUE
        if (path.startsWith('/users')) return USER
        return path.startsWith('/organizations') ? OTHER_ORG : RESOURCE
    })
    db.writes = []
    const verb = method.toLowerCase() as 'get' | 'post' | 'patch' | 'delete'
    const client = request(server)
    const { status } = await client[verb](`${url}?organizationId=${OTHER_ORG}`)
        .set('Authorization', `Bearer ${token}`)
        .send(method === 'GET' ? undefined : (BODIES[route] ?? {}))
    return status
}

const guarded = routes.filter((route) => !(route in OPEN_ROUTES))

describe('API key from another organization', () => {
    it('is checked against real routes', () => {
        expect(routes.length).toBeGreaterThan(50)
        expect(routes).toEqual(expect.arrayContaining(Object.keys(OPEN_ROUTES)))
        expect(routes).toEqual(expect.arrayContaining(Object.keys(BODIES)))
    })

    it.each(guarded)('is refused by %s', async (route) => {
        // Resources of the owner's other organization, then personal ones.
        for (const organizationId of [OTHER_ORG, null]) {
            for (const requestedBy of [USER, COLLEAGUE]) {
                Object.assign(db, { organizationId, requestedBy })
                expect([403, 404]).toContain(await call(route, API_KEY))
                expect(db.writes).toEqual([])
            }
        }
    })

    it.each(guarded)('is what %s refuses, not the request', async (route) => {
        Object.assign(db, { organizationId: OTHER_ORG, requestedBy: COLLEAGUE })
        const session = generateAccessToken({
            userId: USER,
            email: 'u@b.dev',
            role: 'admin',
        })
        expect([400, 401, 403, 404]).not.toContain(await call(route, session))
    })
})
