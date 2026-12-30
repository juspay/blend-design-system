import { execFileSync, spawnSync } from 'node:child_process'
import {
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    symlinkSync,
    unlinkSync,
    writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { afterEach, describe, expect, it } from 'vitest'
import { formatStagedFiles } from '../../../../scripts/format-staged.mjs'

const require = createRequire(import.meta.url)
const prettier = require('prettier')
const scriptPath = resolve(__dirname, '../../../../scripts/format-staged.mjs')
const tempDirs: string[] = []

function makeGitRepo(files: Record<string, string>) {
    const dir = mkdtempSync(join(tmpdir(), 'format-staged-'))
    tempDirs.push(dir)
    execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' })
    execFileSync('git', ['config', 'user.email', 'test@example.com'], {
        cwd: dir,
    })
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir })
    writeFileSync(
        join(dir, '.prettierrc'),
        JSON.stringify({
            trailingComma: 'es5',
            tabWidth: 4,
            semi: false,
            singleQuote: true,
        })
    )
    writeFileSync(join(dir, '.prettierignore'), 'ignored/\n')
    writeFileSync(join(dir, '.gitignore'), 'gitignored/\n')
    for (const [rel, content] of Object.entries(files)) {
        const abs = join(dir, rel)
        mkdirSync(dirname(abs), { recursive: true })
        writeFileSync(abs, content, 'utf8')
    }
    return dir
}

afterEach(() => {
    while (tempDirs.length > 0) {
        rmSync(tempDirs.pop()!, { recursive: true, force: true })
    }
})

describe('formatStagedFiles', () => {
    it('formats and re-stages unformatted files literally without globbing brackets or staging untracked/ignored files', async () => {
        const repo = makeGitRepo({
            'src/a file.ts': 'export const x="hello";\n',
            '-dash.ts': 'export const y=1;\n',
            'showcase/[id]/page.tsx': 'export const p="route";\n',
            'showcase/i/page.tsx': 'export const initial = 1\n',
            'untracked.ts': 'export const z="untouched";\n',
            'ignored/skip.ts': 'export const ignored="bad";\n',
            'gitignored/gen.ts': 'export const gen="bad";\n',
            'binary.unknownext': 'raw-bytes',
        })
        // Commit showcase/i/page.tsx then leave an unstaged edit on it
        execFileSync('git', ['add', '--', 'showcase/i/page.tsx'], { cwd: repo })
        execFileSync('git', ['commit', '-m', 'init'], {
            cwd: repo,
            stdio: 'ignore',
        })
        writeFileSync(
            join(repo, 'showcase/i/page.tsx'),
            'export const initial = 2\n'
        )

        execFileSync(
            'git',
            [
                '--literal-pathspecs',
                'add',
                '--',
                'src/a file.ts',
                '-dash.ts',
                'showcase/[id]/page.tsx',
                'ignored/skip.ts',
                'binary.unknownext',
            ],
            { cwd: repo }
        )
        execFileSync(
            'git',
            ['--literal-pathspecs', 'add', '-f', '--', 'gitignored/gen.ts'],
            { cwd: repo }
        )

        const result = await formatStagedFiles(repo, { prettier })
        expect(result.checked).toBe(3)
        expect(result.formatted).toEqual([
            '-dash.ts',
            'showcase/[id]/page.tsx',
            'src/a file.ts',
        ])
        expect(result.blockedPartial).toEqual([])

        expect(readFileSync(join(repo, 'src/a file.ts'), 'utf8')).toBe(
            "export const x = 'hello'\n"
        )
        expect(
            execFileSync('git', ['show', ':0:showcase/[id]/page.tsx'], {
                cwd: repo,
                encoding: 'utf8',
            })
        ).toBe("export const p = 'route'\n")
        // Unstaged edit in showcase/i/page.tsx must NOT be staged by [id] glob
        expect(
            execFileSync('git', ['show', ':0:showcase/i/page.tsx'], {
                cwd: repo,
                encoding: 'utf8',
            })
        ).toBe('export const initial = 1\n')
        expect(
            execFileSync('git', ['diff', '--cached', '--name-only'], {
                cwd: repo,
                encoding: 'utf8',
            })
        ).not.toContain('untracked.ts')
    })

    it('checks staged blobs of partially-staged files without mutating working tree or staging unstaged hunks', async () => {
        const repo = makeGitRepo({
            'clean-staged.ts': "export const a = 'ok'\n",
            'dirty-staged.ts': 'export const b="bad";\n',
            'also-unformatted.ts': 'export const c="bad";\n',
        })
        execFileSync(
            'git',
            [
                'add',
                '--',
                'clean-staged.ts',
                'dirty-staged.ts',
                'also-unformatted.ts',
            ],
            { cwd: repo }
        )
        writeFileSync(
            join(repo, 'clean-staged.ts'),
            'export const a="unstaged-unformatted";\n'
        )
        writeFileSync(
            join(repo, 'dirty-staged.ts'),
            'export const b="unstaged-second-edit";\n'
        )

        const result = await formatStagedFiles(repo, { prettier })
        expect(result.formatted).toEqual([])
        expect(result.blockedPartial).toEqual(['dirty-staged.ts'])
        // Atomic: neither partial files nor other staged files were mutated
        expect(readFileSync(join(repo, 'also-unformatted.ts'), 'utf8')).toBe(
            'export const c="bad";\n'
        )
        expect(readFileSync(join(repo, 'dirty-staged.ts'), 'utf8')).toBe(
            'export const b="unstaged-second-edit";\n'
        )
        expect(
            execFileSync('git', ['show', ':0:dirty-staged.ts'], {
                cwd: repo,
                encoding: 'utf8',
            })
        ).toBe('export const b="bad";\n')
    })

    it('stages exact formatted snapshot and preserves newer editor saves made mid-format', async () => {
        const repo = makeGitRepo({
            'race.ts': 'export const v="staged";\n',
        })
        execFileSync('git', ['add', '--', 'race.ts'], { cwd: repo })

        const racingPrettier = {
            ...prettier,
            format: async (
                content: string,
                options: Record<string, unknown>
            ) => {
                const out = await prettier.format(content, options)
                // Simulate developer saving a new edit while Prettier is running
                writeFileSync(
                    join(repo, 'race.ts'),
                    'export const v="newer-editor-save";\n'
                )
                return out
            },
        }

        const result = await formatStagedFiles(repo, {
            prettier: racingPrettier,
        })
        expect(result.formatted).toEqual(['race.ts'])
        // Index gets the formatted staged snapshot; working tree keeps newer save
        expect(
            execFileSync('git', ['show', ':0:race.ts'], {
                cwd: repo,
                encoding: 'utf8',
            })
        ).toBe("export const v = 'staged'\n")
        expect(readFileSync(join(repo, 'race.ts'), 'utf8')).toBe(
            'export const v="newer-editor-save";\n'
        )
    })

    it('stays atomic on syntax errors so retries succeed cleanly after fixing syntax', async () => {
        const repo = makeGitRepo({
            'a.ts': 'export const a="bad";\n',
            'b.ts': 'export const = ;\n',
        })
        execFileSync('git', ['add', '--', 'a.ts', 'b.ts'], { cwd: repo })

        await expect(formatStagedFiles(repo, { prettier })).rejects.toThrow(
            /Prettier failed on b\.ts/
        )
        // a.ts must not have been rewritten on disk before the error
        expect(readFileSync(join(repo, 'a.ts'), 'utf8')).toBe(
            'export const a="bad";\n'
        )

        // Fix b.ts and retry: both files format cleanly with no blockedPartial
        writeFileSync(join(repo, 'b.ts'), 'export const b="fixed";\n')
        execFileSync('git', ['add', '--', 'b.ts'], { cwd: repo })

        const retry = await formatStagedFiles(repo, { prettier })
        expect(retry.blockedPartial).toEqual([])
        expect(retry.formatted).toEqual(['a.ts', 'b.ts'])
    })

    it('uses git index modes to skip symlinks (even if deleted/replaced on disk) and handles renames', async () => {
        const repo = makeGitRepo({
            'target.ts': 'export const ok = 1\n',
            'old.ts': 'export const moved="bad";\n',
        })
        execFileSync('git', ['add', '--', 'target.ts', 'old.ts'], { cwd: repo })
        execFileSync('git', ['commit', '-m', 'init'], {
            cwd: repo,
            stdio: 'ignore',
        })

        symlinkSync(join(repo, 'target.ts'), join(repo, 'link.ts'))
        execFileSync('git', ['add', '--', 'link.ts'], { cwd: repo })
        unlinkSync(join(repo, 'link.ts')) // deleted symlink in working tree

        execFileSync('git', ['mv', 'old.ts', 'new.ts'], { cwd: repo })

        const result = await formatStagedFiles(repo, { prettier })
        expect(result.checked).toBe(1)
        expect(result.formatted).toEqual(['new.ts'])
        expect(result.blockedPartial).toEqual([])
        expect(
            execFileSync('git', ['show', ':0:new.ts'], {
                cwd: repo,
                encoding: 'utf8',
            })
        ).toBe("export const moved = 'bad'\n")
    })

    it('runs the real CLI in an isolated temp repo for exit 0 and exit 1 paths', () => {
        const repo = makeGitRepo({
            'ok.ts': 'export const a="fixme";\n',
        })
        execFileSync('git', ['add', '--', 'ok.ts'], { cwd: repo })

        const passRun = spawnSync(process.execPath, [scriptPath], {
            cwd: repo,
            encoding: 'utf8',
        })
        expect(passRun.status).toBe(0)
        expect(passRun.stdout).toMatch(/formatted and re-staged 1 file/)
        expect(
            execFileSync('git', ['show', ':0:ok.ts'], {
                cwd: repo,
                encoding: 'utf8',
            })
        ).toBe("export const a = 'fixme'\n")

        // Partially staged unformatted file -> exit 1 with clear stderr
        writeFileSync(join(repo, 'partial.ts'), 'export const p="bad";\n')
        execFileSync('git', ['add', '--', 'partial.ts'], { cwd: repo })
        writeFileSync(join(repo, 'partial.ts'), 'export const p="unstaged";\n')

        const failRun = spawnSync(process.execPath, [scriptPath], {
            cwd: repo,
            encoding: 'utf8',
        })
        expect(failRun.status).toBe(1)
        expect(failRun.stderr).toMatch(/Partially staged files/)
        expect(failRun.stderr).toContain('partial.ts')
    })
})
