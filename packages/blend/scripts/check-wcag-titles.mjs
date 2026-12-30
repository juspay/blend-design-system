#!/usr/bin/env node
/**
 * WCAG criterion metadata gate (#1958), not a measure of compliance.
 * Existing non-canonical titles are explicitly tracked for human review.
 * New or changed malformed tags and stale baseline allowances fail CI.
 */
import { readFileSync, writeFileSync } from 'fs'
import { dirname, join, relative } from 'path'
import { fileURLToPath } from 'url'
import { walkTestFiles } from './lib/testSkipScan.mjs'
import {
    compareWcagBaseline,
    isAccessibilityTestFile,
    scanWcagTitles,
} from './lib/wcagTitleScan.mjs'

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const baselinePath = join(pkgRoot, 'scripts', 'wcag-title-baseline.json')
const hits = walkTestFiles(join(pkgRoot, '__tests__'))
    .filter(isAccessibilityTestFile)
    .flatMap((file) =>
        scanWcagTitles(file).map((hit) => ({
            ...hit,
            file: relative(pkgRoot, file).split('\\').join('/'),
        }))
    )

const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
const { added, stale, next } = compareWcagBaseline(hits, baseline)

// Prune allowances during reviewed migrations, but never bless a new
// malformed annotation just because --update was passed.
if (process.argv.includes('--update') && added.length === 0) {
    writeFileSync(baselinePath, JSON.stringify(next, null, 4) + '\n')
    console.log(
        `WCAG title baseline pruned: ${hits.length} legacy titles remain.`
    )
    process.exit(0)
}

if (added.length || stale.length) {
    for (const hit of added) {
        console.error(`✗ ${hit.file}:${hit.line}: ${hit.title}`)
        for (const finding of hit.findings) {
            console.error(
                finding.expected
                    ? `  Expected: ${finding.expected}`
                    : finding.number
                      ? `  Unknown or removed WCAG 2.2 criterion: ${finding.number}`
                      : '  Use a static title for WCAG criterion annotations.'
            )
        }
    }
    for (const [key] of stale) {
        const [file, title] = JSON.parse(key)
        console.error(`✗ Stale WCAG title allowance: ${file}: ${title}`)
    }
    console.error(
        'Review the criterion annotation against WCAG 2.2; update the baseline only when retiring legacy labels.'
    )
    process.exit(1)
}

console.log(
    `✓ No new malformed WCAG criterion annotations; ${hits.length} legacy titles remain for review.`
)
