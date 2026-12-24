import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: [
            {
                // Resolve the package to its source, so edits hot-reload and
                // every file shares one ThemeContext. Exact match only: the
                // `/node` and `/tokens` subpaths keep resolving to `dist`.
                find: /^@juspay\/blend-design-system$/,
                replacement: fileURLToPath(
                    new URL('../../packages/blend/lib/main.ts', import.meta.url)
                ),
            },
        ],
    },
})
