import { defaultExclude, defineConfig } from 'vitest/config'
import { resolve } from 'path'
import { resolveMaxWorkers } from './vitest.workers'

const PERFORMANCE_TESTS = '**/*.performance.test.tsx'
const A11Y_TESTS = [
    '**/*.accessibility.test.{ts,tsx}',
    '**/*Accessibility.test.{ts,tsx}',
]

const maxWorkers = resolveMaxWorkers()

export default defineConfig({
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './vitest.setup.ts',
        css: true,
        // Local machines are just as starved as CI once the full suite is
        // running; a single budget avoids "passes alone, times out in suite".
        testTimeout: 15000,
        hookTimeout: 10000,
        // Default is (cores - 1) workers. That many concurrent jsdom
        // environments starve each other and turn waitFor polls into timeouts.
        // Cap locally (override via Vitest's VITEST_MAX_THREADS or --maxWorkers);
        // CI (typically 2-core runners) keeps vitest's default.
        ...(maxWorkers === undefined ? {} : { maxWorkers }),
        pool: 'threads',
        projects: [
            {
                extends: true,
                test: {
                    name: 'unit',
                    exclude: [
                        ...defaultExclude,
                        PERFORMANCE_TESTS,
                        ...A11Y_TESTS,
                    ],
                },
            },
            {
                extends: true,
                test: {
                    name: 'a11y',
                    include: A11Y_TESTS,
                    // extends: true inherits './vitest.setup.ts' from root config
                    setupFiles: ['./vitest.setup.a11y.ts'],
                },
            },
            {
                extends: true,
                test: {
                    name: 'performance',
                    include: [PERFORMANCE_TESTS],
                    // Wall-clock assertions: run after every other project,
                    // one file at a time, in a single worker.
                    sequence: { groupOrder: 1 },
                    poolOptions: { threads: { singleThread: true } },
                },
            },
        ],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            reportsDirectory: './coverage',
            // All library source is measured. Excluded are only files with no
            // logic to test: token value tables, type-only modules, shipped
            // accessibility self-reports, i18n message tables, barrels and the
            // build entry points.
            include: ['lib/**/*.{ts,tsx}'],
            exclude: [
                'node_modules/',
                'dist/',
                '**/*.d.ts',
                '**/*.config.*',
                '**/mockData.ts',
                '**/*.stories.tsx',
                '**/lib/components/ButtonV2/**/accessibility/**',
                '**/index.ts',
                '**/*.tokens.{ts,tsx}',
                '**/*.token.ts',
                '**/*.types.ts',
                '**/types.ts',
                'lib/types/**',
                '**/*AccessibilityReport.ts',
                '**/*.messages.ts',
                'lib/main.ts',
                'lib/node.ts',
                'lib/token-engine.ts',
                'lib/token-engine-server.ts',
            ],
            // Generate coverage even if tests fail
            reportOnFailure: true,
            // Issue #1886: CI fails if coverage drops below these floors.
            // Measured 1 Dec 2026 over the scope above: statements 56.23%,
            // branches 76.46%, functions 67.59%, lines 56.23%, rounded down.
            // A PR that raises a metric by more than 1 point raises its floor
            // here too, ratcheting toward the 80% target.
            thresholds: {
                statements: 56,
                branches: 76,
                functions: 67,
                lines: 56,
            },
        },
    },
    resolve: {
        alias: {
            '@': resolve(__dirname, './lib'),
            // Must precede the bare package alias, which would otherwise rewrite
            // `/node` to `lib/main.ts/node`. Lets tests import token-engine
            // source, which resolves factories through this entry.
            '@juspay/blend-design-system/node': resolve(
                __dirname,
                './lib/node.ts'
            ),
            '@juspay/blend-design-system': resolve(__dirname, './lib/main.ts'),
        },
    },
})
