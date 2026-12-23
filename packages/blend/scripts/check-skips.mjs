#!/usr/bin/env node
/**
 * Build gate: no NEW skipped, todo or focused tests (issue #1880).
 *
 *   node scripts/check-skips.mjs            check against the baseline
 *   node scripts/check-skips.mjs --update   rewrite the baseline
 *
 * A skipped test is worse than a missing one: it still shows up in the file,
 * so readers assume the behaviour is covered. In Nov 2026 ~580 cases sat
 * under `describe.skip` / `it.skip`, and two of those suites were hiding
 * shipped regressions (V1 Switch uncontrolled mode, Radio native `value`).
 *
 * The gate counts `.skip`, `.skipIf`, `.runIf` and `.todo` on
 * describe/suite/it/test/bench (including chains such as
 * `it.concurrent.skip` and `describe.skip.each`), vitest's options form
 * (`it('t', { skip: true }, fn)`), and `xit` / `xdescribe` / `xtest`, in every *.test.* / *.spec.* file of the package. Entries are
 * keyed by file, kind and title, with no line numbers, so unrelated edits do
 * not churn the baseline, and a skip added to a file that already has one is
 * still caught.
 *
 * `.only` (and `{ only: true }`, `fit`, `fdescribe`) always fails and can never be baselined:
 * a focused test silently drops every other test in its file.
 *
 * Re-enabling a test makes its baseline entry stale. A stale entry would let
 * the same skip be added back unnoticed, so it fails in CI and is only a
 * notice locally: the PR that re-enables a test prunes the baseline too, with
 * `pnpm test:skips:baseline`.
 *
 * Need a skip anyway? Fix or delete the test instead where you can. If it
 * truly cannot run here (e.g. it needs real layout), delete it and cover the
 * behaviour where it can run. A temporary skip needs the baseline updated in
 * the same PR, with the reason and a tracking issue in the test's comment.
 */
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { dirname, join, relative } from 'path'
import { fileURLToPath } from 'url'
import { scanTestFile, walkTestFiles } from './lib/testSkipScan.mjs'

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const BASELINE = join(pkgRoot, 'scripts', 'test-skips-baseline.json')

const counts = new Map()
const focused = []
for (const file of walkTestFiles(pkgRoot)) {
    for (const hit of scanTestFile(file)) {
        const rel = relative(pkgRoot, hit.file).split('\\').join('/')
        if (hit.kind === 'only') {
            focused.push(`  ${rel}:${hit.line}  ${hit.call}('${hit.title}')`)
            continue
        }
        const key = `${rel} | [${hit.kind}] ${hit.title}`
        const entry = counts.get(key) ?? { count: 0, lines: [], call: hit.call }
        entry.count += 1
        entry.lines.push(hit.line)
        counts.set(key, entry)
    }
}

if (focused.length > 0) {
    console.error(
        `\n✖ ${focused.length} focused test(s) found. \`.only\` runs that test alone and ` +
            'silently drops every other test in the file; it can never be baselined:\n\n' +
            focused.join('\n') +
            '\n\nRemove the `.only` before committing.\n'
    )
    process.exit(1)
}

if (process.argv.includes('--update')) {
    const sorted = Object.fromEntries(
        [...counts.entries()]
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([key, { count }]) => [key, count])
    )
    writeFileSync(BASELINE, JSON.stringify(sorted, null, 4) + '\n')
    const total = [...counts.values()].reduce((n, e) => n + e.count, 0)
    console.log(`Test-skip baseline updated: ${total} known skip(s) recorded.`)
    process.exit(0)
}

const baseline = existsSync(BASELINE)
    ? JSON.parse(readFileSync(BASELINE, 'utf8'))
    : {}

const added = []
for (const [key, { count, lines, call }] of counts) {
    const allowed = baseline[key] ?? 0
    if (count > allowed) {
        const [file, rest] = key.split(' | ')
        added.push(`  ${file}:${lines.join(',')}  ${call}  ${rest}`)
    }
}

const stale = Object.entries(baseline).filter(
    ([key, count]) => (counts.get(key)?.count ?? 0) < count
).length

const staleFails = stale > 0 && Boolean(process.env.CI)

if (stale > 0) {
    const log = staleFails ? console.error : console.log
    log(
        `${staleFails ? '\n✖' : 'test skips:'} ${stale} baseline entr${stale === 1 ? 'y is' : 'ies are'} no longer present ` +
            '(re-enabled or deleted). Run `pnpm test:skips:baseline` to prune' +
            (staleFails
                ? ' and commit the result: a stale entry would let that skip come back unnoticed.\n'
                : '; CI fails until you do.')
    )
}

if (added.length > 0) {
    console.error(
        `\n✖ ${added.length} new skipped/todo test(s):\n\n` +
            added.join('\n') +
            '\n\nA skipped test still reads as coverage, so the count may only go down ' +
            '(issue #1880). Fix the test, or delete it if it cannot run under jsdom ' +
            'and cover the behaviour elsewhere. If a temporary skip is unavoidable, ' +
            'explain why with a tracking issue in a comment and run ' +
            '`pnpm test:skips:baseline` in the same PR.\n'
    )
    process.exit(1)
}

if (staleFails) process.exit(1)

const remaining = [...counts.values()].reduce((n, e) => n + e.count, 0)
console.log(
    remaining > 0
        ? `✔ No new skipped, todo or focused tests (${remaining} known skip(s) remain).`
        : '✔ No skipped, todo or focused tests.'
)
