/**
 * Finds accessibility self-reports under `lib/`, which is published to npm.
 * Used by `scripts/check-a11y-reports.mjs`.
 */
import { readdirSync } from 'fs'
import { join, relative } from 'path'

/**
 * A report is anything in a `components/<Name>/accessibility/` folder, or any
 * file named like one. `lib/utils/accessibility` is real library code, so the
 * folder rule covers `components/` only.
 */
const REPORT_PATTERNS = [
    /(^|\/)components\/(.+\/)?accessibility\//,
    /AccessibilityReport\.[^/]+$/,
    /ACCESSIBILITY[_-]REPORT[^/]*$/i,
]

export const isReportPath = (path) =>
    REPORT_PATTERNS.some((pattern) => pattern.test(path))

/** Report files under `<pkgRoot>/lib`, as sorted `/`-separated paths. */
export const findReports = (pkgRoot) =>
    readdirSync(join(pkgRoot, 'lib'), { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
            relative(pkgRoot, join(entry.parentPath ?? entry.path, entry.name))
                .split('\\')
                .join('/')
        )
        .filter(isReportPath)
        .sort()
