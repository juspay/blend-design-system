import { spawnSync } from 'child_process'
import { existsSync, realpathSync } from 'fs'
import { createRequire } from 'module'
import { dirname, join, relative, resolve } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const DEFAULT_BLEND_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BLEND_PREFIX_RE = /^(?:\.[/\\])?packages[/\\]blend(?:[/\\]|$)/
const PROBE_TOKEN = '__BLEND_TEST_FILE_PROBE__'

const USAGE_ERROR =
    'Usage: pnpm test:blend:file <path-or-pattern> [vitest flags]\n' +
    'Refusing to run the full Blend test suite without a specific file filter. ' +
    'If a value-taking flag (e.g. --changed, --exclude) consumed your path, place the file filter first. ' +
    'Use `pnpm test:blend:run` for the full suite.'

export const normalizeBlendTestPath = (arg) => {
    const trimmed = arg.trim()
    if (!trimmed) return ''
    return trimmed.replace(BLEND_PREFIX_RE, '')
}

export const isCatchAllFilter = (filter, blendDir = DEFAULT_BLEND_DIR) => {
    const slashNormalized = filter.replaceAll('\\', '/')
    if (!slashNormalized || slashNormalized === '/') {
        return true
    }
    const rel = relative(
        blendDir,
        resolve(blendDir, slashNormalized)
    ).replaceAll('\\', '/')
    if (rel === '' || rel.startsWith('..')) {
        return true
    }
    return rel.toLowerCase() === '__tests__'
}

export function prepareTestFileArgs(
    rawArgs,
    parseCLI,
    blendDir = DEFAULT_BLEND_DIR
) {
    const strippedLeading = rawArgs[0] === '--' ? rawArgs.slice(1) : rawArgs

    let cleanedArgs = strippedLeading
    const dashIndex = strippedLeading.indexOf('--')
    if (dashIndex !== -1) {
        const beforeDash = strippedLeading.slice(0, dashIndex)
        const afterDash = strippedLeading.slice(dashIndex + 1)
        if (afterDash.some((arg) => arg === '--' || arg.startsWith('-'))) {
            return {
                ok: false,
                error:
                    'Unsupported `--` separator before option-like arguments. ' +
                    'Pass Vitest flags and file paths without `--`.',
            }
        }
        cleanedArgs = [...beforeDash, ...afterDash]
    }

    let initialParsed
    try {
        initialParsed = parseCLI(['vitest', 'run', ...cleanedArgs])
    } catch (error) {
        return {
            ok: false,
            error: error instanceof Error ? error.message : String(error),
        }
    }

    if (initialParsed.filter.length === 0) {
        return { ok: false, error: USAGE_ERROR }
    }

    const forwarded = [...cleanedArgs]
    const fileArgs = []

    for (let i = 0; i < cleanedArgs.length; i += 1) {
        if (cleanedArgs[i].startsWith('-')) {
            continue
        }
        const probe = [...cleanedArgs]
        probe[i] = PROBE_TOKEN
        let probeParsed
        try {
            probeParsed = parseCLI(['vitest', 'run', ...probe])
        } catch {
            continue
        }
        if (
            probeParsed.filter.length !== initialParsed.filter.length ||
            !probeParsed.filter.includes(PROBE_TOKEN)
        ) {
            continue
        }

        const normalized = normalizeBlendTestPath(cleanedArgs[i])
        if (normalized.startsWith('-')) {
            return {
                ok: false,
                error: `Invalid test file filter "${cleanedArgs[i]}". Pass a specific test file or pattern under packages/blend.`,
            }
        }
        if (isCatchAllFilter(normalized, blendDir)) {
            return {
                ok: false,
                error: `Refusing broad test filter "${cleanedArgs[i]}". Pass a specific test file or subdirectory under packages/blend.`,
            }
        }
        fileArgs.push(normalized)
        forwarded[i] = normalized
    }

    let finalParsed
    try {
        finalParsed = parseCLI(['vitest', 'run', ...forwarded])
    } catch (error) {
        return {
            ok: false,
            error: error instanceof Error ? error.message : String(error),
        }
    }

    if (
        finalParsed.filter.length === 0 ||
        finalParsed.filter.length !== fileArgs.length ||
        (finalParsed.options['--']?.length ?? 0) > 0
    ) {
        return { ok: false, error: USAGE_ERROR }
    }

    return {
        ok: true,
        fileArgs: finalParsed.filter,
        vitestArgs: ['run', ...forwarded],
    }
}

export async function runCli(argv = process.argv.slice(2)) {
    const vitestEntry = join(
        DEFAULT_BLEND_DIR,
        'node_modules',
        'vitest',
        'vitest.mjs'
    )
    const blendRequire = createRequire(join(DEFAULT_BLEND_DIR, 'package.json'))
    let vitestNodeEntry
    try {
        vitestNodeEntry = blendRequire.resolve('vitest/node')
    } catch {
        vitestNodeEntry = null
    }

    if (!existsSync(vitestEntry) || !vitestNodeEntry) {
        console.error(
            `Vitest not found under ${DEFAULT_BLEND_DIR}/node_modules. Run \`pnpm install:blend\` or \`pnpm install\` first.`
        )
        return 1
    }

    const { parseCLI } = await import(pathToFileURL(vitestNodeEntry).href)
    const parsed = prepareTestFileArgs(argv, parseCLI, DEFAULT_BLEND_DIR)
    if (!parsed.ok) {
        console.error(parsed.error)
        return 1
    }

    const result = spawnSync(
        process.execPath,
        [vitestEntry, ...parsed.vitestArgs],
        {
            cwd: DEFAULT_BLEND_DIR,
            stdio: 'inherit',
        }
    )

    if (result.error) {
        console.error(result.error.message)
        return 1
    }
    return result.status ?? 1
}

const isEntrypoint =
    Boolean(process.argv[1]) &&
    existsSync(process.argv[1]) &&
    realpathSync(fileURLToPath(import.meta.url)) ===
        realpathSync(process.argv[1])

if (isEntrypoint) {
    process.exit(await runCli())
}
