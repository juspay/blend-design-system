import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { dirname, join } from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { findReports } from '../../scripts/lib/a11yReportScan.mjs'

/** The scanner behind the `a11y:reports:check` build gate. */
describe('a11yReportScan', () => {
    let root: string

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'a11y-report-scan-'))
        mkdirSync(join(root, 'lib'))
    })

    afterEach(() => {
        rmSync(root, { recursive: true, force: true })
    })

    const write = (path: string) => {
        const file = join(root, path)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, '')
    }

    it('finds report folders and report files anywhere in lib', () => {
        const reports = [
            'lib/components/Button/ACCESSIBILITY_REPORT.md',
            'lib/components/Button/accessibility/index.ts',
            'lib/components/Inputs/TextInput/accessibility/Demo.tsx',
            'lib/components/TabsV2/TabsV2AccessibilityReport.ts',
            'lib/utils/ModalAccessibilityReport.tsx',
        ]
        reports.forEach(write)

        expect(findReports(root)).toEqual(reports)
    })

    it('ignores library code and the archive outside lib', () => {
        write('lib/components/Button/Button.tsx')
        write('lib/utils/accessibility/focus-trap.ts')
        write('accessibility-reports/Button/ButtonAccessibilityReport.ts')

        expect(findReports(root)).toEqual([])
    })
})
