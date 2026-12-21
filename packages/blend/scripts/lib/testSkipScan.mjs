import { readdirSync, readFileSync, statSync } from 'fs'
import { join } from 'path'
import ts from 'typescript'

/** Test-suite builders vitest (and the jest-style globals) expose. */
const BUILDERS = new Set(['describe', 'suite', 'it', 'test', 'bench'])

/** Modifier on a builder → finding kind. */
const MODIFIERS = new Map([
    ['skip', 'skip'],
    ['skipIf', 'skip'],
    ['runIf', 'skip'],
    ['todo', 'todo'],
    ['only', 'only'],
])

/** Jest-style aliases, in case they are ever imported or globally defined. */
const ALIASES = new Map([
    ['xit', 'skip'],
    ['xtest', 'skip'],
    ['xdescribe', 'skip'],
    ['fit', 'only'],
    ['fdescribe', 'only'],
])

const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/
const SKIP_DIRS = new Set(['node_modules', 'dist', 'coverage', '.turbo'])

/** Every test file under `dir`, the same set vitest's default include picks. */
export function walkTestFiles(dir) {
    const out = []
    for (const name of readdirSync(dir)) {
        if (SKIP_DIRS.has(name) || name.startsWith('.')) continue
        const full = join(dir, name)
        if (statSync(full).isDirectory()) out.push(...walkTestFiles(full))
        else if (TEST_FILE.test(name)) out.push(full)
    }
    return out.sort()
}

/**
 * Unwraps a callee such as `it.concurrent.skip`, `describe.skip.each([...])`
 * or `it.skipIf(cond)` into its root identifier and member names.
 */
function calleeChain(expr) {
    const names = []
    let node = expr
    for (;;) {
        if (ts.isPropertyAccessExpression(node)) {
            names.unshift(node.name.text)
            node = node.expression
        } else if (ts.isCallExpression(node)) {
            // `it.skipIf(cond)(...)` and `describe.each(table)(...)`
            node = node.expression
        } else if (ts.isTaggedTemplateExpression(node)) {
            // describe.each`table`(...)
            node = node.tag
        } else break
    }
    return ts.isIdentifier(node) ? { root: node.text, names } : null
}

function titleOf(call, sourceFile) {
    const arg = call.arguments[0]
    if (!arg) return '<untitled>'
    if (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg))
        return arg.text
    return arg.getText(sourceFile).replace(/\s+/g, ' ').slice(0, 120)
}

/**
 * Finds every skipped, todo or focused test/suite in one file.
 * Only the outermost call of a chain is reported, so `it.skipIf(x)('t', fn)`
 * yields one finding, not two.
 */
export function scanTestFile(file) {
    const text = readFileSync(file, 'utf8')
    const sourceFile = ts.createSourceFile(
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
            // skip inner calls of a chain: their parent call reports them
            !(
                ts.isCallExpression(node.parent) &&
                node.parent.expression === node
            )
        ) {
            const chain = calleeChain(node.expression)
            if (chain) {
                let kind = ALIASES.get(chain.root)
                if (!kind && BUILDERS.has(chain.root)) {
                    for (const name of chain.names) {
                        if (MODIFIERS.has(name)) {
                            kind = MODIFIERS.get(name)
                            break
                        }
                    }
                }
                if (kind) {
                    const { line } = sourceFile.getLineAndCharacterOfPosition(
                        node.getStart(sourceFile)
                    )
                    hits.push({
                        file,
                        line: line + 1,
                        kind,
                        call: [chain.root, ...chain.names].join('.'),
                        title: titleOf(node, sourceFile),
                    })
                }
            }
        }
        ts.forEachChild(node, visit)
    }
    visit(sourceFile)
    return hits
}
