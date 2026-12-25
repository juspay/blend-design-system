import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'

export default tseslint.config([
    globalIgnores(['dist']),
    {
        files: ['**/*.{ts,tsx}'],
        extends: [
            js.configs.recommended,
            tseslint.configs.recommended,
            reactHooks.configs['recommended-latest'],
            reactRefresh.configs.vite,
        ],
        languageOptions: {
            ecmaVersion: 2020,
            globals: globals.browser,
            parserOptions: {
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
    {
        // The site is built from Blend alone, so it shows what Blend can do.
        files: ['src/**/*.{ts,tsx}'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        'JSXOpeningElement > JSXIdentifier[name=/^[a-z]/]',
                    message:
                        'Use a Blend component, or Block and Text for layout.',
                },
                {
                    selector: 'JSXAttribute[name.name="className"]',
                    message: 'Style with Blend props and tokens, not classes.',
                },
            ],
        },
    },
    {
        files: ['src/**/*.{ts,tsx}'],
        ignores: ['src/lib/blendInternals.ts'],
        rules: {
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            group: ['**/packages/blend/**'],
                            message:
                                'Import from @juspay/blend-design-system, or add it to src/lib/blendInternals.ts.',
                        },
                    ],
                },
            ],
        },
    },
    {
        // These export data that happens to contain JSX, not components.
        files: ['src/engine/slots.tsx', 'src/playgrounds/**/*.tsx'],
        rules: { 'react-refresh/only-export-components': 'off' },
    },
])
