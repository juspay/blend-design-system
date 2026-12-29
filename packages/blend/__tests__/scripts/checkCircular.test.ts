import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
    evaluateAllowlist,
    scanCircularDependencies,
} from '../../scripts/lib/cycleScan.mjs'

const tempDirs: string[] = []

function makeFixture(files: Record<string, string>): string {
    const dir = mkdtempSync(join(tmpdir(), 'blend-cycle-scan-'))
    tempDirs.push(dir)
    for (const [relPath, content] of Object.entries(files)) {
        const full = join(dir, relPath)
        mkdirSync(join(full, '..'), { recursive: true })
        writeFileSync(full, content, 'utf8')
    }
    return dir
}

afterEach(() => {
    while (tempDirs.length > 0) {
        rmSync(tempDirs.pop()!, { recursive: true, force: true })
    }
})

describe('cycleScan', () => {
    it('returns empty list for an acyclic module graph', () => {
        const root = makeFixture({
            'a.ts': `import { b } from './b'\nexport const a = b + 1\n`,
            'b.ts': `import type { C } from './c'\nexport const b = 2 as C\n`,
            'c.ts': `export type C = number\n`,
        })
        expect(scanCircularDependencies(root).cycles).toEqual([])
    })

    it('detects runtime, type-only, export type, and inline import() type cycles', () => {
        const root = makeFixture({
            'a.ts': `import { b } from './b'\nexport const a = b\n`,
            'b.ts': `import { a } from './a'\nexport const b = a\n`,
            't1.ts': `import type { T2 } from './t2'\nexport type T1 = { t: T2 }\n`,
            't2.ts': `export type { T1 } from './t1'\nexport type T2 = string\n`,
            'c.ts': `export type C = import('./d').Box<import('./d').D>\n`,
            'd.ts': `import type { C } from './c'\nexport type Box<T> = { v: T }\nexport type D = { c: C }\n`,
        })
        expect(scanCircularDependencies(root).cycles).toEqual([
            ['a.ts', 'b.ts'],
            ['c.ts', 'd.ts'],
            ['t1.ts', 't2.ts'],
        ])
    })

    it('matches TypeScript .js/.jsx-to-.ts substitution precedence, dynamic import, require, and skips tests/stories', () => {
        const root = makeFixture({
            // TS resolves `./b.js` to `b.ts` even when `b.js` also exists
            'a.ts': `export const loadB = () => import(\`./b.js\`, { with: { type: 'json' } })\n`,
            'b.ts': `const a = require(\`./a.jsx\`)\nexport const b = a\n`,
            'b.js': `export const decoy = 1\n`,
            'self.ts': `import { x } from './self'\nexport const x = x\n`,
            'ignored.test.mjs': `import './ignored.stories.jsx'\n`,
            'ignored.stories.jsx': `import './ignored.test.mjs'\n`,
            '__tests__/helper.ts': `import './other'\n`,
            '__tests__/other.ts': `import './helper'\n`,
        })
        expect(scanCircularDependencies(root).cycles).toEqual([
            ['a.ts', 'b.ts'],
            ['self.ts'],
        ])
    })

    it('distinguishes opposite 3-node directed cycles end-to-end and rejects reversed allowlist cycles', () => {
        const fwd = makeFixture({
            'a.ts': `import './b'\n`,
            'b.ts': `import './c'\n`,
            'c.ts': `import './a'\n`,
        })
        const rev = makeFixture({
            'a.ts': `import './c'\n`,
            'c.ts': `import './b'\n`,
            'b.ts': `import './a'\n`,
        })
        const fwdCycles = scanCircularDependencies(fwd).cycles
        const revCycles = scanCircularDependencies(rev).cycles
        expect(fwdCycles).toEqual([['a.ts', 'b.ts', 'c.ts']])
        expect(revCycles).toEqual([['a.ts', 'c.ts', 'b.ts']])

        const allowFwd = [['a.ts', 'b.ts', 'c.ts']]
        expect(evaluateAllowlist(fwdCycles, allowFwd)).toEqual({
            disallowed: [],
            allowed: 1,
            stale: [],
        })
        expect(evaluateAllowlist(revCycles, allowFwd)).toEqual({
            disallowed: [['a.ts', 'c.ts', 'b.ts']],
            allowed: 0,
            stale: ['a.ts -> b.ts -> c.ts'],
        })
    })

    it('resolves inherited tsconfig paths, baseUrl, package exports self-imports, and cross-root cycles', () => {
        const mono = makeFixture({
            'tsconfig.base.json': JSON.stringify({
                compilerOptions: {
                    module: 'ESNext',
                    moduleResolution: 'bundler',
                    paths: {
                        '@shared/base-alias': [
                            '${configDir}/../blend/lib/node.ts',
                        ],
                    },
                },
            }),
            'packages/blend/tsconfig.json': JSON.stringify({
                extends: '../../tsconfig.base.json',
                compilerOptions: {
                    baseUrl: '.',
                    paths: {
                        '@blend-design/token-engine': [
                            '../token-engine/src/index.ts',
                        ],
                    },
                },
            }),
            'packages/token-engine/package.json': JSON.stringify({
                name: '@blend-design/token-engine',
                exports: {
                    '.': './src/index.ts',
                },
            }),
            'packages/token-engine/tsconfig.json': JSON.stringify({
                extends: '../../tsconfig.base.json',
                compilerOptions: {
                    baseUrl: '.',
                },
            }),
            'packages/blend/lib/context/index.ts': `import { x } from 'lib/i18n/ctx'\nexport const ctx = x\n`,
            'packages/blend/lib/i18n/ctx.ts': `import type { ctx } from 'lib/context'\nexport const x = 1\n`,
            'packages/blend/lib/node.ts': `import { resolve } from '@blend-design/token-engine'\nexport const token = resolve\n`,
            // Uses package.json exports self-import (`@blend-design/token-engine`)
            // and inherited `@shared/base-alias` from tsconfig.base.json
            'packages/token-engine/src/index.ts': `import { helper } from 'src/helper'\nexport const resolve = helper\n`,
            'packages/token-engine/src/helper.ts': `import type { resolve } from '@blend-design/token-engine'\nimport { token } from '@shared/base-alias'\nexport const helper = token as typeof resolve\n`,
        })

        const blendLib = join(mono, 'packages/blend/lib')
        const { cycles } = scanCircularDependencies(
            [
                {
                    root: blendLib,
                    tsconfigPath: join(mono, 'packages/blend/tsconfig.json'),
                },
                {
                    root: join(mono, 'packages/token-engine/src'),
                    tsconfigPath: join(
                        mono,
                        'packages/token-engine/tsconfig.json'
                    ),
                },
            ],
            { labelRoot: blendLib }
        )

        expect(cycles).toEqual([
            [
                '../../token-engine/src/helper.ts',
                '../../token-engine/src/index.ts',
            ],
            [
                '../../token-engine/src/helper.ts',
                'node.ts',
                '../../token-engine/src/index.ts',
            ],
            ['context/index.ts', 'i18n/ctx.ts'],
        ])
    })

    it('bounds witness cycles polynomially on a 48-node branching ladder SCC', () => {
        const files: Record<string, string> = {}
        const layers = 24
        for (let i = 0; i < layers; i += 1) {
            const nextA = i + 1 < layers ? `./a${i + 1}` : './a0'
            const nextB = i + 1 < layers ? `./b${i + 1}` : './b0'
            files[`a${i}.ts`] = `import '${nextA}'\nimport '${nextB}'\n`
            files[`b${i}.ts`] = `import '${nextA}'\nimport '${nextB}'\n`
        }
        const root = makeFixture(files)
        const { cycles, filesScanned } = scanCircularDependencies(root)
        expect(filesScanned).toBe(layers * 2)
        expect(cycles.length).toBeGreaterThan(0)
        // At most one shortest witness per cyclic edge (4 edges per layer)
        expect(cycles.length).toBeLessThanOrEqual(layers * 4)
    })

    it('fails closed on missing/empty roots and malformed or broken-extends tsconfigs', () => {
        const valid = makeFixture({ 'a.ts': `export const a = 1\n` })
        const empty = makeFixture({ 'README.md': '# empty\n' })
        const brokenExtends = makeFixture({
            'tsconfig.json': JSON.stringify({
                extends: './does-not-exist.json',
            }),
            'src/a.ts': `export const a = 1\n`,
        })
        const truncatedJson = makeFixture({
            'tsconfig.json': '{',
            'src/a.ts': `export const a = 1\n`,
        })
        expect(() =>
            scanCircularDependencies(join(tmpdir(), 'definitely-missing-root'))
        ).toThrow(/not found/)
        expect(() => scanCircularDependencies([valid, empty])).toThrow(
            /No source files found/
        )
        expect(() =>
            scanCircularDependencies([
                {
                    root: join(brokenExtends, 'src'),
                    tsconfigPath: join(brokenExtends, 'tsconfig.json'),
                },
            ])
        ).toThrow(/Failed to parse tsconfig/)
        expect(() =>
            scanCircularDependencies([
                {
                    root: join(truncatedJson, 'src'),
                    tsconfigPath: join(truncatedJson, 'tsconfig.json'),
                },
            ])
        ).toThrow(/Failed to parse tsconfig/)
    })

    it('passes the live check-circular CLI across Blend + token-engine', () => {
        const scriptPath = resolve(
            __dirname,
            '../../scripts/check-circular.mjs'
        )
        const stdout = execFileSync(process.execPath, [scriptPath], {
            encoding: 'utf8',
        })
        expect(stdout).toMatch(
            /✔ No disallowed circular dependencies across \d+ files\. \(\d+ documented intentional recursions? allowed\.\)/
        )
    })
})
