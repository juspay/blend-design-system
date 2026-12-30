import { readFileSync } from 'fs'
import { createRequire } from 'module'
import { resolve } from 'path'
import { afterEach, describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const storybookDir = resolve(__dirname, '../../../../apps/storybook')
const mainConfigPath = resolve(storybookDir, '.storybook/main.cjs')
const storybookPackageJsonPath = resolve(storybookDir, 'package.json')

const ESSENTIALS_BUNDLED_ADDONS = [
    '@storybook/addon-actions',
    '@storybook/addon-backgrounds',
    '@storybook/addon-controls',
    '@storybook/addon-docs',
    '@storybook/addon-highlight',
    '@storybook/addon-measure',
    '@storybook/addon-outline',
    '@storybook/addon-toolbars',
    '@storybook/addon-viewport',
]

interface StorybookMainConfig {
    addons: string[]
    core: { disableTelemetry?: boolean }
    typescript: (
        baseConfig: Record<string, unknown>,
        options?: { configType?: string }
    ) => Promise<{
        reactDocgen: false | string
        reactDocgenTypescriptOptions?: {
            shouldExtractLiteralValuesFromEnum?: boolean
            propFilter?: (prop: { parent?: { fileName: string } }) => boolean
        }
    }>
    viteFinal: (config: {
        resolve?: { alias?: Record<string, string> }
        build?: Record<string, unknown>
    }) => Promise<{
        resolve?: { alias?: Record<string, string> }
        build?: Record<string, unknown>
    }>
}

const mainConfig = require(mainConfigPath) as StorybookMainConfig

const ENV_KEYS = ['CI', 'STORYBOOK_DOCGEN', 'npm_lifecycle_event', 'NODE_ENV']
const savedEnv = Object.fromEntries(
    ENV_KEYS.map((key) => [key, process.env[key]])
)

function setEnv(overrides: Record<string, string | undefined>) {
    for (const key of ENV_KEYS) {
        delete process.env[key]
    }
    for (const [key, value] of Object.entries(overrides)) {
        if (value !== undefined) {
            process.env[key] = value
        }
    }
}

afterEach(() => {
    setEnv(savedEnv)
})

describe('apps/storybook/.storybook/main.cjs', () => {
    it.each([
        ['DEV default', {}, 'DEVELOPMENT', false],
        [
            'DEV with STORYBOOK_DOCGEN=1',
            { STORYBOOK_DOCGEN: '1' },
            'DEVELOPMENT',
            'react-docgen-typescript',
        ],
        [
            'DEV with STORYBOOK_DOCGEN=true',
            { STORYBOOK_DOCGEN: 'true' },
            'DEVELOPMENT',
            'react-docgen-typescript',
        ],
        [
            'DEV with padded uppercase STORYBOOK_DOCGEN',
            { STORYBOOK_DOCGEN: '  TRUE  ' },
            'DEVELOPMENT',
            'react-docgen-typescript',
        ],
        [
            'DEV with whitespace-only STORYBOOK_DOCGEN',
            { STORYBOOK_DOCGEN: '   ' },
            'DEVELOPMENT',
            false,
        ],
        [
            'DEV with STORYBOOK_DOCGEN=0',
            { STORYBOOK_DOCGEN: '0' },
            'DEVELOPMENT',
            false,
        ],
        [
            'DEV with STORYBOOK_DOCGEN=FALSE',
            { STORYBOOK_DOCGEN: 'FALSE' },
            'DEVELOPMENT',
            false,
        ],
        [
            'DEV with CI=true fails closed',
            { CI: 'true' },
            'DEVELOPMENT',
            'react-docgen-typescript',
        ],
        [
            'DEV with CI=1 fails closed',
            { CI: '1' },
            'DEVELOPMENT',
            'react-docgen-typescript',
        ],
        ['DEV with CI=0 skips docgen', { CI: '0' }, 'DEVELOPMENT', false],
        [
            'PROD default with unset NODE_ENV',
            {},
            'PRODUCTION',
            'react-docgen-typescript',
        ],
        [
            'PROD build-storybook keeps docgen',
            { npm_lifecycle_event: 'build-storybook' },
            'PRODUCTION',
            'react-docgen-typescript',
        ],
        [
            'PROD build-storybook:fast skips docgen locally',
            { npm_lifecycle_event: 'build-storybook:fast' },
            'PRODUCTION',
            false,
        ],
        [
            'PROD build-storybook:fast with STORYBOOK_DOCGEN=1 keeps docgen',
            {
                npm_lifecycle_event: 'build-storybook:fast',
                STORYBOOK_DOCGEN: '1',
            },
            'PRODUCTION',
            'react-docgen-typescript',
        ],
        [
            'PROD build-storybook:fast with CI=true fails closed',
            { CI: 'true', npm_lifecycle_event: 'build-storybook:fast' },
            'PRODUCTION',
            'react-docgen-typescript',
        ],
        [
            'PROD build-storybook:fast with CI=1 fails closed',
            { CI: '1', npm_lifecycle_event: 'build-storybook:fast' },
            'PRODUCTION',
            'react-docgen-typescript',
        ],
        [
            'PROD build-storybook:fast with CI=0 skips docgen',
            { CI: '0', npm_lifecycle_event: 'build-storybook:fast' },
            'PRODUCTION',
            false,
        ],
        [
            'PROD build-storybook:fast with padded CI=FALSE skips docgen',
            { CI: '  FALSE  ', npm_lifecycle_event: 'build-storybook:fast' },
            'PRODUCTION',
            false,
        ],
        [
            'missing configType fails closed',
            {},
            undefined,
            'react-docgen-typescript',
        ],
    ] as const)(
        'resolves reactDocgen for %s',
        async (_label, env, configType, expectedDocgen) => {
            setEnv(env)
            const result = await mainConfig.typescript(
                { check: false },
                configType ? { configType } : undefined
            )
            expect(result.reactDocgen).toBe(expectedDocgen)
            expect(result).toMatchObject({ check: false })
            expect(
                result.reactDocgenTypescriptOptions
                    ?.shouldExtractLiteralValuesFromEnum
            ).toBe(true)
        }
    )

    it('disables telemetry and registers only installed non-duplicate addons', () => {
        const pkg = JSON.parse(
            readFileSync(storybookPackageJsonPath, 'utf8')
        ) as {
            dependencies?: Record<string, string>
            devDependencies?: Record<string, string>
        }
        const declaredDeps = new Set([
            ...Object.keys(pkg.dependencies ?? {}),
            ...Object.keys(pkg.devDependencies ?? {}),
        ])

        expect(mainConfig.core.disableTelemetry).toBe(true)
        expect(mainConfig.addons).toContain('@storybook/addon-essentials')
        for (const addon of mainConfig.addons) {
            expect(declaredDeps.has(addon), `${addon} must be installed`).toBe(
                true
            )
        }
        for (const bundledAddon of ESSENTIALS_BUNDLED_ADDONS) {
            expect(
                mainConfig.addons,
                `${bundledAddon} is already provided by addon-essentials`
            ).not.toContain(bundledAddon)
            expect(
                declaredDeps.has(bundledAddon),
                `${bundledAddon} should not be duplicated in apps/storybook/package.json`
            ).toBe(false)
        }
    })

    it('disables reportCompressedSize idempotently while preserving build and alias config', async () => {
        const input = {
            resolve: { alias: { existing: '/tmp/existing' } },
            build: { sourcemap: true },
        }
        const first = await mainConfig.viteFinal(input)
        expect(first.build).toEqual({
            sourcemap: true,
            reportCompressedSize: false,
        })
        expect(first.resolve?.alias?.existing).toBe('/tmp/existing')
        expect(first.resolve?.alias?.['@juspay/blend-design-system']).toBe(
            resolve(__dirname, '../../lib/main.ts')
        )

        const beforeSecond = structuredClone(first)
        const second = await mainConfig.viteFinal(first)
        expect(second).toEqual(beforeSecond)

        const minimal = await mainConfig.viteFinal({})
        expect(minimal).toEqual({ build: { reportCompressedSize: false } })
    })
})
