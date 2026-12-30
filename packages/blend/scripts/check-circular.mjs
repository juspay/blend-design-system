// Circular-dependency gate for the component library (issue #1473).
//
// Fails (exit 1) on ANY circular dependency across `lib/` and bundled
// `packages/token-engine/src/` — including `import type`, `export type`, and
// inline `import()` type cycles — EXCEPT a small allowlist of genuinely-recursive
// components that render each other (e.g. a menu item renders a submenu which
// renders menu items).
//
// Uses a single-pass TypeScript AST graph scan (`scripts/lib/cycleScan.mjs`)
// with TypeScript's own module resolver, Tarjan SCC, and shortest-BFS witness
// extraction in polynomial time.
//
// To add a NEW allowed cycle you must justify it here — the default answer is
// "break the cycle", not "allowlist it".
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
    evaluateAllowlist,
    scanCircularDependencies,
} from './lib/cycleScan.mjs'

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const libRoot = resolve(pkgRoot, 'lib')
const tokenEngineRoot = resolve(pkgRoot, '../token-engine')
const MAX_DISPLAYED_CYCLES = 10

// Directed cycle allowlist. Order is load-bearing: a reverse-direction cycle
// through the same files is NOT allowlisted and will fail the gate.
const ALLOWLIST = [
    ['components/Menu/MenuItem.tsx', 'components/Menu/SubMenu.tsx'],
    [
        'components/MultiSelect/MultiSelectMenuItem.tsx',
        'components/MultiSelect/MultiSelectSubMenu.tsx',
    ],
    [
        'components/MultiSelectV2/MultiSelectV2MenuItem.tsx',
        'components/MultiSelectV2/MultiSelectV2SubMenu.tsx',
    ],
    // The DataTable pivot preview renders a nested DataTable (a pivot preview IS
    // a table), so DataTable -> PivotTableModal -> PivotPreviewPanel -> DataTable
    // is genuinely recursive.
    [
        'components/DataTable/DataTable.tsx',
        'components/DataTable/PivotTableModal/index.tsx',
        'components/DataTable/PivotTableModal/PivotPreviewPanel.tsx',
    ],
]

const { cycles, filesScanned } = scanCircularDependencies(
    [
        {
            root: libRoot,
            tsconfigPath: resolve(pkgRoot, 'tsconfig.json'),
        },
        {
            root: resolve(tokenEngineRoot, 'src'),
            tsconfigPath: resolve(tokenEngineRoot, 'tsconfig.json'),
        },
    ],
    { labelRoot: libRoot }
)

const { disallowed, allowed, stale } = evaluateAllowlist(cycles, ALLOWLIST)
const staleFails = stale.length > 0 && Boolean(process.env.CI)

if (stale.length > 0) {
    const log = staleFails ? console.error : console.warn
    log(
        `${staleFails ? '\n✖' : '⚠'} ${stale.length} stale ALLOWLIST entry(ies) no longer cyclic:\n` +
            stale.map((s) => `  - ${s}`).join('\n') +
            (staleFails
                ? '\nRemove stale entries from ALLOWLIST in scripts/check-circular.mjs so resolved cycles cannot sneak back in.\n'
                : '')
    )
}

if (disallowed.length > 0) {
    console.error(
        `\n✖ ${disallowed.length} disallowed circular dependency(ies) found across ${filesScanned} files:\n`
    )
    const shown = disallowed.slice(0, MAX_DISPLAYED_CYCLES)
    shown.forEach((c, i) =>
        console.error(`  ${i + 1}) ${c.join(' > ')} > ${c[0]}`)
    )
    if (disallowed.length > shown.length) {
        console.error(
            `  ... and ${disallowed.length - shown.length} more cycle(s) (showing ${shown.length} shortest).`
        )
    }
    console.error(
        '\nBreak the cycle (extract shared types to a leaf module, import concrete\n' +
            'paths instead of barrels, avoid importing the package root `main`).\n' +
            'Only for genuine mutual-recursion components, add the cycle to ALLOWLIST\n' +
            'in scripts/check-circular.mjs with justification.\n'
    )
    process.exit(1)
}

if (staleFails) process.exit(1)

console.log(
    `✔ No disallowed circular dependencies across ${filesScanned} files.` +
        (allowed
            ? ` (${allowed} documented intentional recursion${allowed > 1 ? 's' : ''} allowed.)`
            : '')
)
