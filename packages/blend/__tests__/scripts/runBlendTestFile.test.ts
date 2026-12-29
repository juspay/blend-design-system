import { execFileSync } from 'child_process'
import { createRequire } from 'module'
import { join, resolve } from 'path'
import { pathToFileURL } from 'url'
import { describe, expect, it } from 'vitest'
import { normalizeBlendTestPath } from '../../scripts/run-test-file.mjs'

const blendDir = resolve(__dirname, '../..')
const scriptPath = resolve(blendDir, 'scripts/run-test-file.mjs')
const vitestEntry = resolve(blendDir, 'node_modules/vitest/vitest.mjs')
const vitestNodeEntry = createRequire(join(blendDir, 'package.json')).resolve(
    'vitest/node'
)

type ParseResult =
    | { ok: true; fileArgs: string[]; vitestArgs: string[] }
    | { ok: false; error: string }

/**
 * Evaluates prepareTestFileArgs in a real Node ESM process with Vitest's own
 * parseCLI (`vitest/node` cannot load inside jsdom because of esbuild's
 * Uint8Array realm check).
 */
function evalPrepareArgsBatch(cases: readonly (readonly string[])[]) {
    const driver = `
        import { parseCLI } from ${JSON.stringify(pathToFileURL(vitestNodeEntry).href)};
        import { prepareTestFileArgs } from ${JSON.stringify(pathToFileURL(scriptPath).href)};
        const cases = JSON.parse(process.argv[1]);
        process.stdout.write(JSON.stringify(cases.map((argv) => prepareTestFileArgs(argv, parseCLI, ${JSON.stringify(blendDir)}))));
    `
    const output = execFileSync(
        process.execPath,
        ['--input-type=module', '-e', driver, JSON.stringify(cases)],
        { cwd: blendDir, encoding: 'utf8' }
    )
    return JSON.parse(output) as ParseResult[]
}

describe('run-test-file', () => {
    it('rejects empty, flag-only, and Vitest value-flag invocations', () => {
        const cases = [
            [],
            ['--'],
            ['--maxWorkers=2'],
            ['--maxWorkers', '2'],
            ['--max-workers', '2'],
            ['--maxWorkers'],
            ['--exclude', 'foo'],
            ['--silent', 'true'],
            ['--sequence.seed', '0'],
            ['--coverage.reporter', 'text'],
            ['--bogus-flag', 'foo.test.ts'],
            ['--changed', 'foo.test.ts'],
            ['-t', 'accessibility'],
            ['--project', 'a11y', '--silent'],
        ]
        const results = evalPrepareArgsBatch(cases)
        cases.forEach((argv, idx) => {
            expect(results[idx].ok, JSON.stringify(argv)).toBe(false)
        })
    })

    it('rejects blank, equivalent root, parent, absolute-root, and flag-prefixed filters', () => {
        const cases = [
            [''],
            ['   '],
            ['.'],
            ['./'],
            ['./.'],
            ['..'],
            ['/'],
            ['../blend'],
            ['__tests__'],
            ['__tests__/'],
            ['./__tests__'],
            ['./__tests__/'],
            ['__tests__/.'],
            ['__tests__//'],
            ['__TESTS__'],
            ['packages/blend'],
            ['packages/blend/'],
            ['packages/blend/.'],
            ['packages/blend/./__tests__'],
            ['./packages/blend/'],
            [blendDir],
            [join(blendDir, '__tests__')],
            ['packages/blend/--silent=bad'],
            ['packages/blend/--coverage.enabled=bad'],
        ]
        const results = evalPrepareArgsBatch(cases)
        cases.forEach((argv, idx) => {
            expect(results[idx].ok, JSON.stringify(argv)).toBe(false)
        })
    })

    it('accepts valid boolean flags in both space-separated and equals forms', () => {
        const file = '__tests__/scripts/runBlendTestFile.test.ts'
        const cases = [
            ['--watch', 'false', file],
            ['--watch=false', file],
            ['--isolate', 'false', file],
            ['--isolate=false', file],
            ['--coverage', 'false', file],
            ['--coverage=false', file],
            ['--fileParallelism', 'false', file],
            ['--fileParallelism=false', file],
            ['--passWithNoTests', 'false', file],
            ['--passWithNoTests=false', file],
        ]
        const results = evalPrepareArgsBatch(cases)
        cases.forEach((argv, idx) => {
            expect(results[idx], JSON.stringify(argv)).toEqual({
                ok: true,
                fileArgs: [file],
                vitestArgs: ['run', ...argv],
            })
        })
    })

    it('normalizes repo-root packages/blend prefixes without mutating option values', () => {
        expect(
            normalizeBlendTestPath(
                'packages/blend/__tests__/components/Spinner/Spinner.accessibility.test.tsx'
            )
        ).toBe('__tests__/components/Spinner/Spinner.accessibility.test.tsx')
        expect(
            normalizeBlendTestPath(
                './packages/blend/__tests__/scripts/i18nScan.test.ts'
            )
        ).toBe('__tests__/scripts/i18nScan.test.ts')

        const [result] = evalPrepareArgsBatch([
            [
                '--',
                '--maxWorkers',
                '2',
                '-t',
                'packages/blend/keep-option-value',
                'packages/blend/__tests__/components/Spinner/Spinner.accessibility.test.tsx',
            ],
        ])
        expect(result).toEqual({
            ok: true,
            fileArgs: [
                '__tests__/components/Spinner/Spinner.accessibility.test.tsx',
            ],
            vitestArgs: [
                'run',
                '--maxWorkers',
                '2',
                '-t',
                'packages/blend/keep-option-value',
                '__tests__/components/Spinner/Spinner.accessibility.test.tsx',
            ],
        })
    })

    it('strips mid-argv -- before file filters so Vitest actually applies the filter', () => {
        const [result] = evalPrepareArgsBatch([
            [
                '--maxWorkers=2',
                '--',
                'packages/blend/__tests__/scripts/runBlendTestFile.test.ts',
            ],
        ])
        expect(result).toEqual({
            ok: true,
            fileArgs: ['__tests__/scripts/runBlendTestFile.test.ts'],
            vitestArgs: [
                'run',
                '--maxWorkers=2',
                '__tests__/scripts/runBlendTestFile.test.ts',
            ],
        })

        // Verify Vitest's real file discovery selects only this 1 file
        if (!result.ok) throw new Error('expected ok')
        const listed = execFileSync(
            process.execPath,
            [vitestEntry, 'list', '--filesOnly', ...result.vitestArgs.slice(1)],
            { cwd: blendDir, encoding: 'utf8' }
        )
            .trim()
            .split('\n')
            .filter(Boolean)
        expect(listed).toHaveLength(1)
        expect(listed[0]).toMatch(
            /__tests__\/scripts\/runBlendTestFile\.test\.ts$/
        )
    })

    it('rejects -- followed by option-like arguments', () => {
        const [result] = evalPrepareArgsBatch([
            ['--maxWorkers=2', '--', '-not-a-file.test.ts'],
        ])
        expect(result.ok).toBe(false)
    })

    it('exits non-zero via CLI when invoked without a valid file filter', () => {
        for (const cliArgs of [
            ['--maxWorkers=2'],
            ['--exclude', 'foo'],
            ['./__tests__/'],
            [blendDir],
        ]) {
            let exitCode = 0
            let stderr = ''
            try {
                execFileSync(process.execPath, [scriptPath, ...cliArgs], {
                    encoding: 'utf8',
                    stdio: ['ignore', 'pipe', 'pipe'],
                })
            } catch (error) {
                const err = error as { status?: number; stderr?: string }
                exitCode = err.status ?? 1
                stderr = err.stderr ?? ''
            }
            expect(exitCode, JSON.stringify(cliArgs)).toBe(1)
            expect(stderr, JSON.stringify(cliArgs)).toContain('Refusing')
        }
    })
})
