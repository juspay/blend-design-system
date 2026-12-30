import { readFileSync } from 'fs'
import ts from 'typescript'
import { calleeChain } from './testSkipScan.mjs'
import criteria from './wcag22-criteria.json' with { type: 'json' }

// Criterion identifiers, titles and levels only (not the normative text).
// W3C Recommendation: https://www.w3.org/TR/WCAG22/#toc
// 4.1.1 Parsing was removed in WCAG 2.2.

// Match both accessibility filename conventions in vitest.config.ts.
export function isAccessibilityTestFile(file) {
    return /(?:\.accessibility|Accessibility)\.test\.tsx?$/.test(file)
}

const BUILDERS = new Set([
    'describe',
    'suite',
    'it',
    'test',
    'bench',
    'xit',
    'xtest',
    'xdescribe',
    'fit',
    'fdescribe',
])

/**
 * Criterion metadata, not an accessibility assertion. A valid annotation
 * identifies a criterion; only a review of the test can establish coverage.
 * General WCAG prose and version numbers (for example WCAG 2.2) are not tags.
 */
export function validateWcagTitle(title) {
    const findings = []
    for (const match of title.matchAll(/\bWCAG[ \t]+(\d+(?:\.\d+){2,})/gi)) {
        const number = match[1]
        const criterion = criteria[number]
        if (!criterion) {
            findings.push({ number, expected: null })
            continue
        }
        const expected = `WCAG ${number} ${criterion.name} (Level ${criterion.level})`
        const rest = title.slice(match.index)
        if (
            !rest.startsWith(expected) ||
            /\w/.test(rest[expected.length] ?? '')
        ) {
            findings.push({ number, expected })
        }
    }
    return findings
}

/** Inspect literal test titles through TypeScript's AST, never comments/code strings. */
export function scanWcagTitles(file, text = readFileSync(file, 'utf8')) {
    const source = ts.createSourceFile(
        file,
        text,
        ts.ScriptTarget.Latest,
        true,
        file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    )
    const hits = []
    const visit = (node) => {
        if (
            ts.isCallExpression(node) &&
            node.arguments.length > 0 &&
            !(
                node.parent?.expression === node &&
                (ts.isCallExpression(node.parent) ||
                    ts.isPropertyAccessExpression(node.parent) ||
                    ts.isElementAccessExpression(node.parent))
            )
        ) {
            const chain = calleeChain(node.expression)
            const arg = node.arguments[0]
            if (
                chain &&
                BUILDERS.has(chain.root) &&
                ts.isStringLiteralLike(arg)
            ) {
                const findings = validateWcagTitle(arg.text)
                if (findings.length) {
                    const { line } = source.getLineAndCharacterOfPosition(
                        arg.getStart(source)
                    )
                    hits.push({
                        file,
                        line: line + 1,
                        title: arg.text,
                        findings,
                    })
                }
            } else if (
                chain &&
                BUILDERS.has(chain.root) &&
                /\bWCAG[ \t]+\d+(?:\.\d+){2,}/i.test(arg.getText(source))
            ) {
                const { line } = source.getLineAndCharacterOfPosition(
                    arg.getStart(source)
                )
                hits.push({
                    file,
                    line: line + 1,
                    title: arg.getText(source),
                    findings: [{ number: null, expected: null }],
                })
            }
        }
        ts.forEachChild(node, visit)
    }
    visit(source)
    return hits
}

/**
 * Compare exact titles and multiplicities, not line numbers. Existing legacy
 * labels are recorded so they can be reviewed incrementally; new or changed
 * malformed labels fail, and a removed legacy label cannot be added back
 * under a stale allowance.
 */
export function compareWcagBaseline(hits, baseline) {
    const counts = new Map()
    for (const hit of hits) {
        const key = JSON.stringify([hit.file, hit.title])
        const entry = counts.get(key) ?? { count: 0, hits: [] }
        entry.count++
        entry.hits.push(hit)
        counts.set(key, entry)
    }
    const added = []
    for (const [key, entry] of counts) {
        if (entry.count > (baseline[key] ?? 0)) {
            added.push(...entry.hits.slice(baseline[key] ?? 0))
        }
    }
    const stale = Object.entries(baseline).filter(
        ([key, count]) => (counts.get(key)?.count ?? 0) < count
    )
    const next = Object.fromEntries(
        [...counts]
            .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
            .map(([key, entry]) => [key, entry.count])
    )
    return { added, stale, next }
}
