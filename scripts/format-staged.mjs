#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const GIT_MAX_BUFFER = 50 * 1024 * 1024
const REGULAR_FILE_MODES = new Set(['100644', '100755'])

function gitOutput(repoRoot, args, options = {}) {
    return execFileSync('git', args, {
        cwd: repoRoot,
        encoding: 'utf8',
        maxBuffer: GIT_MAX_BUFFER,
        ...options,
    })
}

function listStagedRegularFiles(repoRoot) {
    const raw = gitOutput(repoRoot, [
        'diff',
        '--cached',
        '--raw',
        '--diff-filter=ACMR',
        '-z',
    ])
    if (!raw) return []

    const tokens = raw.split('\0')
    const entries = []
    let i = 0
    while (i < tokens.length) {
        const meta = tokens[i++]
        if (!meta) continue
        // Format: :<oldMode> <newMode> <oldSha> <newSha> <status>
        const parts = meta.slice(1).split(' ')
        const newMode = parts[1]
        const status = parts[4] ?? ''
        let path
        if (status.startsWith('R') || status.startsWith('C')) {
            i += 1 // skip old path
            path = tokens[i++]
        } else {
            path = tokens[i++]
        }
        if (path && REGULAR_FILE_MODES.has(newMode)) {
            entries.push({ path, mode: newMode })
        }
    }
    return entries
}

function loadPrettier(repoRoot) {
    for (const base of [join(repoRoot, 'package.json'), import.meta.url]) {
        try {
            return createRequire(base)('prettier')
        } catch {
            // Try fallback resolution from script's own node_modules
        }
    }
    throw new Error("Prettier package not found. Run 'pnpm install' first.")
}

/**
 * Checks and auto-formats fully-staged regular files with Prettier in two
 * phases (check/format all in memory before mutating disk or index) so syntax
 * errors or partially-staged failures never leave partial writes behind.
 *
 * Updates the Git index directly with exact formatted blobs (`hash-object` +
 * `update-index --cacheinfo`), avoiding pathspec globbing and intervening-save
 * races, and only writes back to the working tree when it still matches the
 * original staged snapshot.
 */
export async function formatStagedFiles(repoRoot, { prettier } = {}) {
    const stagedEntries = listStagedRegularFiles(repoRoot)
    if (stagedEntries.length === 0) {
        return { checked: 0, formatted: [], blockedPartial: [] }
    }

    const partiallyStaged = new Set(
        gitOutput(repoRoot, ['diff', '--name-only', '-z'])
            .split('\0')
            .filter(Boolean)
    )
    const prettierApi = prettier ?? loadPrettier(repoRoot)
    const ignorePaths = [
        join(repoRoot, '.gitignore'),
        join(repoRoot, '.prettierignore'),
    ].filter(existsSync)
    const ignorePath = ignorePaths.length > 0 ? ignorePaths : undefined

    let checked = 0
    const pendingWrites = []
    const blockedPartial = []

    for (const { path: rel, mode } of stagedEntries) {
        const absPath = resolve(repoRoot, rel)
        const info = await prettierApi.getFileInfo(absPath, {
            ignorePath,
            resolveConfig: true,
        })
        if (info.ignored || !info.inferredParser) continue

        const config =
            (await prettierApi.resolveConfig(absPath, {
                editorconfig: true,
            })) ?? {}
        const options = { ...config, filepath: absPath }
        checked += 1

        try {
            const stagedContent = gitOutput(repoRoot, ['show', `:0:${rel}`])
            const next = await prettierApi.format(stagedContent, options)
            if (next !== stagedContent) {
                if (partiallyStaged.has(rel)) {
                    blockedPartial.push(rel)
                } else {
                    pendingWrites.push({
                        rel,
                        absPath,
                        mode,
                        stagedContent,
                        next,
                    })
                }
            }
        } catch (err) {
            const detail = err instanceof Error ? err.message : String(err)
            throw new Error(`Prettier failed on ${rel}: ${detail}`)
        }
    }

    if (blockedPartial.length > 0) {
        return { checked, formatted: [], blockedPartial }
    }

    const formatted = []
    for (const { rel, absPath, mode, stagedContent, next } of pendingWrites) {
        const blobSha = gitOutput(repoRoot, ['hash-object', '-w', '--stdin'], {
            input: next,
        }).trim()
        gitOutput(repoRoot, ['update-index', '--cacheinfo', mode, blobSha, rel])

        // Only update the working tree if no editor save changed it mid-format.
        try {
            if (readFileSync(absPath, 'utf8') === stagedContent) {
                writeFileSync(absPath, next, 'utf8')
            }
        } catch {
            // Working-tree file disappeared mid-format; keep staged blob only.
        }
        formatted.push(rel)
    }

    return { checked, formatted, blockedPartial }
}

const isCli =
    process.argv[1] &&
    realpathSync(process.argv[1]) ===
        realpathSync(fileURLToPath(import.meta.url))

if (isCli) {
    try {
        const repoRoot = gitOutput(process.cwd(), [
            'rev-parse',
            '--show-toplevel',
        ]).trim()
        const { checked, formatted, blockedPartial } =
            await formatStagedFiles(repoRoot)

        if (formatted.length > 0) {
            console.log(
                `Prettier formatted and re-staged ${formatted.length} file(s).`
            )
        }
        if (blockedPartial.length > 0) {
            console.error(
                'Partially staged files have unformatted staged changes (not auto-rewritten to preserve unstaged edits):'
            )
            for (const file of blockedPartial) {
                console.error(`  - ${file}`)
            }
            console.error('Format and restage them before committing.')
            process.exit(1)
        }
        if (checked > 0 && formatted.length === 0) {
            console.log(
                `Pre-commit formatting passed (${checked} staged file(s) checked).`
            )
        }
    } catch (err) {
        console.error(err instanceof Error ? err.message : String(err))
        process.exit(1)
    }
}
