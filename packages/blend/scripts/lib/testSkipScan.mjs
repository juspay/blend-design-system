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
export function calleeChain(expr) {
    const names = []
    let node = expr
    for (;;) {
        if (ts.isPropertyAccessExpression(node)) {
            names.unshift(node.name.text)
            node = node.expression
        } else if (
            ts.isElementAccessExpression(node) &&
            ts.isStringLiteralLike(node.argumentExpression)
        ) {
            // it['skip'](...)
            names.unshift(node.argumentExpression.text)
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

/** `only` wins: a focused test drops the rest of the file whatever else is set. */
const strongest = (kinds) =>
    kinds.includes('only') ? 'only' : (kinds[0] ?? null)

/** Kind set by the member names of a chain, e.g. `it.concurrent.skip`. */
function chainKind({ root, names }) {
    if (ALIASES.has(root)) return ALIASES.get(root)
    if (!BUILDERS.has(root)) return null
    return strongest(
        names.filter((n) => MODIFIERS.has(n)).map((n) => MODIFIERS.get(n))
    )
}

/**
 * Kind set by vitest's options object: `it('t', { skip: true }, fn)` or the
 * deprecated `it('t', fn, { skip: true })`. Only a literal `false` counts as
 * off; a computed value can skip the test, exactly like `skipIf`.
 */
function optionsKind(call) {
    const kinds = []
    for (const arg of call.arguments.slice(1)) {
        if (!ts.isObjectLiteralExpression(arg)) continue
        for (const prop of arg.properties) {
            const name = prop.name?.text
            if (!['skip', 'todo', 'only'].includes(name)) continue
            if (prop.initializer?.kind === ts.SyntaxKind.FalseKeyword) continue
            kinds.push(name)
        }
    }
    return strongest(kinds)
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
 * yields one finding, not two. A modifier used as a value rather than called
 * (`const d = describe.skip`, `cond ? it : it.skip`) is reported where it is
 * read, since the later call site no longer names it.
 *
 * Not detected: a runtime `ctx.skip()` inside a test body, and options passed
 * through a variable or spread.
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

    const report = (node, kind, call, title) => {
        const { line } = sourceFile.getLineAndCharacterOfPosition(
            node.getStart(sourceFile)
        )
        hits.push({ file, line: line + 1, kind, call, title })
    }

    /** Part of a longer chain, which its outermost node reports. */
    const isInnerLink = (node) =>
        node.parent.expression === node &&
        (ts.isCallExpression(node.parent) ||
            ts.isPropertyAccessExpression(node.parent) ||
            ts.isElementAccessExpression(node.parent))

    const visit = (node) => {
        const isCall = ts.isCallExpression(node)
        const isAccess =
            ts.isPropertyAccessExpression(node) ||
            ts.isElementAccessExpression(node)
        const isTag =
            ts.isTaggedTemplateExpression(node.parent ?? node) &&
            node.parent?.tag === node

        if ((isCall || isAccess) && !isInnerLink(node) && !isTag) {
            const chain = calleeChain(isCall ? node.expression : node)
            if (chain) {
                const call = [chain.root, ...chain.names].join('.')
                const fromChain = chainKind(chain)
                const fromOptions =
                    isCall && BUILDERS.has(chain.root)
                        ? optionsKind(node)
                        : null
                const kind = strongest([fromChain, fromOptions].filter(Boolean))
                if (kind && isCall) {
                    report(node, kind, call, titleOf(node, sourceFile))
                } else if (kind) {
                    const owner = node.parent
                    report(
                        node,
                        kind,
                        call,
                        ts.isVariableDeclaration(owner)
                            ? `${owner.name.getText(sourceFile)} = ${call}`
                            : call
                    )
                }
            }
        }
        ts.forEachChild(node, visit)
    }
    visit(sourceFile)
    return hits
}
