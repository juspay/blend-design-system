import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import ts from 'typescript'

const EXCLUDE_RE = [
    /\.(stories|test|spec)\.[cm]?[jt]sx?$/,
    /(^|\/)__tests__(\/|$)/,
]

const DEFAULT_COMPILER_OPTIONS = {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowJs: true,
    allowImportingTsExtensions: true,
}

const toPosix = (p) => p.split('\\').join('/')

/**
 * Rotate a directed cycle so its lexicographically smallest node comes first,
 * preserving exact directed edge order (`A -> B -> C` != `A -> C -> B`).
 */
function canonicalizeDirectedCycle(cycle) {
    if (cycle.length <= 1) return [...cycle]
    let minIdx = 0
    for (let i = 1; i < cycle.length; i += 1) {
        if (cycle[i] < cycle[minIdx]) minIdx = i
    }
    return [...cycle.slice(minIdx), ...cycle.slice(0, minIdx)]
}

/**
 * Walk `rootDir` and return every non-test, non-story, non-declaration TS/JS
 * source file as a sorted list of absolute paths.
 */
function walkSourceFiles(rootDir) {
    const out = []
    const visit = (dir) => {
        for (const entry of readdirSync(dir)) {
            if (entry === 'node_modules' || entry.startsWith('.')) continue
            const full = join(dir, entry)
            const rel = toPosix(relative(rootDir, full))
            if (EXCLUDE_RE.some((re) => re.test(rel))) continue
            if (statSync(full).isDirectory()) {
                visit(full)
            } else if (
                /\.[cm]?[jt]sx?$/.test(entry) &&
                !/\.d\.[cm]?ts$/.test(entry)
            ) {
                out.push(full)
            }
        }
    }
    visit(rootDir)
    return out.sort()
}

/**
 * Extract every static, type-only, inline `import()` type, dynamic `import()`,
 * and `require()` module specifier from a TS/JS file via `ts.createSourceFile`.
 */
function extractSpecifiers(filePath, sourceText) {
    const sf = ts.createSourceFile(
        filePath,
        sourceText,
        ts.ScriptTarget.Latest,
        false,
        filePath.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    )
    const specifiers = []

    const visit = (node) => {
        if (
            (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
            node.moduleSpecifier &&
            ts.isStringLiteralLike(node.moduleSpecifier)
        ) {
            specifiers.push(node.moduleSpecifier.text)
            return
        }
        if (
            ts.isImportEqualsDeclaration(node) &&
            ts.isExternalModuleReference(node.moduleReference) &&
            ts.isStringLiteralLike(node.moduleReference.expression)
        ) {
            specifiers.push(node.moduleReference.expression.text)
            return
        }
        if (
            ts.isImportTypeNode(node) &&
            ts.isLiteralTypeNode(node.argument) &&
            ts.isStringLiteralLike(node.argument.literal)
        ) {
            specifiers.push(node.argument.literal.text)
        }
        if (
            ts.isCallExpression(node) &&
            node.arguments.length >= 1 &&
            ts.isStringLiteralLike(node.arguments[0])
        ) {
            if (
                node.expression.kind === ts.SyntaxKind.ImportKeyword ||
                (node.arguments.length === 1 &&
                    ts.isIdentifier(node.expression) &&
                    node.expression.text === 'require')
            ) {
                specifiers.push(node.arguments[0].text)
            }
        }
        ts.forEachChild(node, visit)
    }

    visit(sf)
    return specifiers
}

function loadCompilerOptions(tsconfigPath) {
    if (!tsconfigPath) return DEFAULT_COMPILER_OPTIONS
    const absPath = resolve(tsconfigPath)
    const diagnostics = []
    const parsed = ts.getParsedCommandLineOfConfigFile(
        absPath,
        { allowJs: true },
        {
            ...ts.sys,
            onUnRecoverableConfigFileDiagnostic: (d) => diagnostics.push(d),
        }
    )
    const parsingDiagnostics = parsed
        ? ts.getConfigFileParsingDiagnostics(parsed)
        : []
    const errors = [
        ...diagnostics,
        ...parsingDiagnostics.filter((d) => d.code !== 18003),
    ]
    if (!parsed || errors.length > 0) {
        const msg = errors
            .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
            .join('; ')
        throw new Error(`Failed to parse tsconfig ${absPath}: ${msg}`)
    }
    return {
        ...DEFAULT_COMPILER_OPTIONS,
        ...parsed.options,
        allowJs: true,
    }
}

/**
 * Find the shortest directed path from `start` to `goal` within `sccSet`
 * using BFS (O(|V_scc| + |E_scc|)).
 */
function shortestPathInScc(graph, sccSet, start, goal) {
    const parent = new Map([[start, null]])
    const queue = [start]
    let head = 0

    while (head < queue.length) {
        const curr = queue[head++]
        if (curr === goal) {
            const path = []
            for (let node = goal; node !== null; node = parent.get(node)) {
                path.push(node)
            }
            path.reverse()
            return path
        }
        for (const next of graph.get(curr) ?? []) {
            if (!sccSet.has(next) || parent.has(next)) continue
            parent.set(next, curr)
            queue.push(next)
        }
    }
    return null
}

/**
 * Build the module dependency graph across one or more roots using TypeScript's
 * own module resolver (`ts.resolveModuleName`), find Strongly Connected
 * Components via recursive Tarjan's algorithm, and extract minimal directed
 * witness cycles in polynomial time (shortest BFS cycle per cyclic SCC edge).
 *
 * `roots` entries may be a directory path string or `{ root, tsconfigPath }`.
 * Throws if any root is missing or contains zero source files (fail closed).
 */
export function scanCircularDependencies(roots, options = {}) {
    const rawRoots = Array.isArray(roots) ? roots : [roots]
    if (rawRoots.length === 0) {
        throw new Error('At least one source root is required.')
    }

    const normalizedRoots = rawRoots.map((entry) => {
        const isObj = typeof entry === 'object' && entry !== null
        const root = resolve(isObj ? entry.root : entry)
        const tsconfigPath = isObj ? entry.tsconfigPath : undefined
        return { root, tsconfigPath }
    })

    const labelRoot = resolve(options.labelRoot ?? normalizedRoots[0].root)
    const fileToResolver = new Map()

    for (const { root, tsconfigPath } of normalizedRoots) {
        if (!existsSync(root)) {
            throw new Error(`Circular-dependency scan root not found: ${root}`)
        }
        const rootFiles = walkSourceFiles(root)
        if (rootFiles.length === 0) {
            throw new Error(`No source files found under: ${root}`)
        }
        const compilerOptions = loadCompilerOptions(tsconfigPath)
        const cache = ts.createModuleResolutionCache(
            tsconfigPath ? dirname(resolve(tsconfigPath)) : root,
            (s) => s,
            compilerOptions
        )
        const resolver = { compilerOptions, cache }
        for (const file of rootFiles) {
            if (!fileToResolver.has(file)) {
                fileToResolver.set(file, resolver)
            }
        }
    }

    const files = [...fileToResolver.keys()].sort()
    const fileSet = new Set(files)

    // Resolution host scoped to the scanned file set plus `package.json`
    // manifests so TypeScript resolves package `exports` self-imports while
    // never admitting non-scanned files into the cycle graph.
    const host = {
        fileExists: (f) => {
            const abs = resolve(f)
            return (
                fileSet.has(abs) ||
                (basename(abs) === 'package.json' && existsSync(abs))
            )
        },
        readFile: (f) => readFileSync(f, 'utf8'),
    }

    /** @type {Map<string, string[]>} */
    const graph = new Map()
    for (const file of files) {
        const rel = toPosix(relative(labelRoot, file))
        const source = readFileSync(file, 'utf8')
        const { compilerOptions, cache } = fileToResolver.get(file)
        const targets = new Set()
        for (const spec of extractSpecifiers(file, source)) {
            const { resolvedModule } = ts.resolveModuleName(
                spec,
                file,
                compilerOptions,
                host,
                cache
            )
            if (resolvedModule) {
                const resolved = resolve(resolvedModule.resolvedFileName)
                if (fileSet.has(resolved)) {
                    targets.add(toPosix(relative(labelRoot, resolved)))
                }
            }
        }
        graph.set(rel, [...targets].sort())
    }

    // Recursive Tarjan's SCC
    let index = 0
    const indices = new Map()
    const lowlink = new Map()
    const onStack = new Set()
    const stack = []
    const sccs = []

    const strongConnect = (v) => {
        indices.set(v, index)
        lowlink.set(v, index)
        index += 1
        stack.push(v)
        onStack.add(v)

        for (const w of graph.get(v) ?? []) {
            if (!indices.has(w)) {
                strongConnect(w)
                lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)))
            } else if (onStack.has(w)) {
                lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)))
            }
        }

        if (lowlink.get(v) === indices.get(v)) {
            const component = []
            for (;;) {
                const w = stack.pop()
                onStack.delete(w)
                component.push(w)
                if (w === v) break
            }
            sccs.push(component)
        }
    }

    for (const node of graph.keys()) {
        if (!indices.has(node)) strongConnect(node)
    }

    const cycleByKey = new Map()

    for (const scc of sccs) {
        if (scc.length === 1) {
            const only = scc[0]
            if ((graph.get(only) ?? []).includes(only)) {
                cycleByKey.set(only, [only])
            }
            continue
        }

        const sccSet = new Set(scc)
        const sortedScc = [...scc].sort()
        for (const u of sortedScc) {
            for (const v of graph.get(u) ?? []) {
                if (!sccSet.has(v)) continue
                const backPath =
                    v === u ? [u] : shortestPathInScc(graph, sccSet, v, u)
                if (!backPath) continue
                const canonical = canonicalizeDirectedCycle(backPath)
                const key = canonical.join(' -> ')
                if (!cycleByKey.has(key)) {
                    cycleByKey.set(key, canonical)
                }
            }
        }
    }

    const cycles = [...cycleByKey.entries()]
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([, cycle]) => cycle)

    return { cycles, filesScanned: files.length }
}

/**
 * Evaluate discovered cycles against a directed allowlist.
 * Order is load-bearing: a reverse-direction cycle through the same files is
 * NOT allowlisted.
 */
export function evaluateAllowlist(cycles, allowlist) {
    const keyOf = (cycle) => canonicalizeDirectedCycle(cycle).join(' -> ')
    const allowSet = new Set(allowlist.map(keyOf))
    const foundKeys = new Set(cycles.map(keyOf))

    const disallowed = cycles
        .filter((c) => !allowSet.has(keyOf(c)))
        .sort((a, b) => a.length - b.length)
    const allowed = cycles.length - disallowed.length
    const stale = [...allowSet].filter((k) => !foundKeys.has(k))

    return { disallowed, allowed, stale }
}
