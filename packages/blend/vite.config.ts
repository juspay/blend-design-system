import { defineConfig, type Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'path'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'

// Monaco's ESM editor bundle (`editor.main.js`, dynamically imported by the
// CodeEditor wrappers) side-effect-imports dozens of its own `.css` files. In a
// Vite *library* build those are extracted into the shared `dist/style.css`,
// which forces consumers to import the global Blend stylesheet just to get a
// styled editor (#1744). We instead inject the editor stylesheet ourselves at
// runtime — see `components/shared/monacoStyles.ts`, which imports the `min`
// build's self-contained CSS via `?inline`. This plugin neutralizes Monaco's
// own CSS side-effect imports so ~260KB of editor CSS is shipped ONCE (inlined
// in JS, injected on mount) and never duplicated into `style.css`.
//
// It only touches `.css` requests whose importer lives inside `monaco-editor`
// (Monaco's internal imports); our explicit `?inline` import — whose importer
// is a Blend lib file — is left untouched, as is every other package's CSS.
const EMPTY_MONACO_CSS = '\0blend-empty-monaco-css'
const neutralizeMonacoCss = (): Plugin => ({
    name: 'blend-neutralize-monaco-css',
    enforce: 'pre',
    resolveId(source, importer) {
        if (
            source.endsWith('.css') &&
            !source.includes('?inline') &&
            importer?.includes('monaco-editor')
        ) {
            return EMPTY_MONACO_CSS
        }
        return null
    },
    load(id) {
        if (id === EMPTY_MONACO_CSS) return ''
        return null
    },
})

const deprecatedDirectory = resolve(__dirname, 'lib/deprecated')
const packageManifest = JSON.parse(
    readFileSync(resolve(__dirname, 'package.json'), 'utf8')
) as { exports: Record<string, unknown> }
const packageExports = packageManifest.exports
const deprecatedEntries = Object.fromEntries(
    Object.keys(packageExports)
        .filter((exportPath) => exportPath.startsWith('./deprecated/'))
        .map((exportPath) => {
            const componentName = exportPath.replace('./deprecated/', '')
            return [
                `deprecated/${componentName}`,
                resolve(deprecatedDirectory, componentName, 'index.ts'),
            ]
        })
)

export default defineConfig({
    // Relative asset base so URLs referenced from JS (e.g. the Monaco worker
    // chunks in monacoEnvironment) resolve relative to the module via
    // import.meta.url, and work wherever a consumer serves the package assets.
    // Only affects asset URLs (workers, CSS url()), not ES import specifiers.
    base: './',
    plugins: [
        neutralizeMonacoCss(),
        react(),
        dts({
            include: ['lib'],
            entryRoot: resolve(__dirname, 'lib'),
            outDir: resolve(__dirname, 'dist'),
            insertTypesEntry: true,
        }),
    ],
    resolve: {
        alias: [
            {
                find: '@blend-design/token-engine/server',
                replacement: resolve(
                    __dirname,
                    '../token-engine/src/server.ts'
                ),
            },
            {
                find: '@blend-design/token-engine',
                replacement: resolve(__dirname, '../token-engine/src/index.ts'),
            },
            {
                find: '@juspay/blend-design-system/node',
                replacement: resolve(__dirname, 'lib/node.ts'),
            },
            {
                find: /^@juspay\/blend-design-system\/deprecated\/(.+)$/,
                replacement: `${deprecatedDirectory}/$1/index.ts`,
            },
            {
                find: '@juspay/blend-design-system',
                replacement: resolve(__dirname, 'lib/main.ts'),
            },
        ],
    },
    // Emit Monaco's language workers (referenced via `new Worker(new URL(...,
    // import.meta.url), { type: 'module' })` in monacoEnvironment) as ES-module
    // worker chunks, so their URLs resolve relative to the module in consumers.
    worker: {
        format: 'es',
    },
    experimental: {
        // Force an explicit `./` on JS-referenced asset URLs (only the Monaco
        // worker chunks — the sole `new URL(..., import.meta.url)` refs in the
        // library). Without it Vite emits `new URL("assets/x", import.meta.url)`;
        // webpack-5 consumers that re-bundle this ESM (e.g. Next.js
        // transpilePackages) treat a bare `assets/x` as a module request and
        // fail to resolve it. CSS url() (hostType 'css') is left untouched.
        renderBuiltUrl(filename, { hostType }) {
            if (hostType === 'js') return './' + filename
            return { relative: true }
        },
    },
    build: {
        copyPublicDir: false,
        lib: {
            entry: {
                main: resolve(__dirname, 'lib/main.ts'),
                node: resolve(__dirname, 'lib/node.ts'),
                ...deprecatedEntries,
                // IMPORTANT: this entry must NOT be named `tokens` — that would
                // emit `dist/tokens.js` / `dist/tokens.d.ts` next to the
                // `dist/tokens/` directory (built from `lib/tokens/`), and in
                // TypeScript module resolution a file always beats a directory.
                // The root's relative `./tokens` re-exports (FOUNDATION_THEME
                // etc.) would then resolve to the token-engine stub instead of
                // `dist/tokens/index.d.ts`, silently typing them as `any` for
                // every consumer. See issue #1556; scripts/check-dist.mjs
                // guards this class of collision post-build.
                //
                // The same reasoning forbids an entry named `i18n`:
                // `lib/i18n/` emits `dist/i18n/*.d.ts`, so such an entry would
                // put `dist/i18n.d.ts` beside that directory and shadow it.
                // The i18n surface therefore ships through the existing `main`
                // and `node` entries instead, and no entry is added for it.
                'token-engine': resolve(__dirname, 'lib/token-engine.ts'),
                'tokens-server': resolve(
                    __dirname,
                    'lib/token-engine-server.ts'
                ),
            },
            formats: ['es'],
        },
        rollupOptions: {
            external: [
                'react',
                'react/jsx-runtime',
                'react-dom',
                'react-dom/client',
                'react-dom/server',
            ],
            output: {
                assetFileNames: (assetInfo) => {
                    // Publish a stable path for the library stylesheet:
                    // `@juspay/blend-design-system/style.css` -> `dist/style.css`
                    if (assetInfo.name?.endsWith('.css')) return 'style.css'
                    return 'assets/[name][extname]'
                },
                entryFileNames: '[name].js',
            },
        },
    },
})
