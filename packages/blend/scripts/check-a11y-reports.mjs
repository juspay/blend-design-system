#!/usr/bin/env node
/**
 * Build gate: no accessibility self-reports in `lib/` (issue #1889).
 *
 *   node scripts/check-a11y-reports.mjs
 *
 * `lib/` is published to npm. Handwritten reports there shipped compliance
 * claims that nothing checked against the code, and some were false. The old
 * ones are archived in `accessibility-reports/`, which is not published.
 */
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { findReports } from './lib/a11yReportScan.mjs'

const reports = findReports(join(dirname(fileURLToPath(import.meta.url)), '..'))

if (reports.length > 0) {
    console.error(
        `✗ Accessibility reports found in lib/, which is published to npm:\n\n` +
            reports.map((path) => `  ${path}`).join('\n') +
            `\n\nCover the behaviour in __tests__/**/*.accessibility.test.tsx instead.` +
            `\nSee accessibility-reports/README.md and issue #1889.`
    )
    process.exit(1)
}

console.log('✓ No accessibility reports in lib/')
