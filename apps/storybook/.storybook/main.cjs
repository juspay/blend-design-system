const path = require('path')

/** @param {string | undefined} value */
const parseEnvFlag = (value) => {
    const normalized = value?.trim().toLowerCase()
    return Boolean(normalized) && normalized !== 'false' && normalized !== '0'
}

/**
 * @typedef {import('@storybook/react-vite').StorybookConfig} ReactViteStorybookConfig
 * @typedef {Omit<ReactViteStorybookConfig, 'typescript'> & {
 *     typescript?: import('storybook/internal/types').PresetValue<
 *         ReactViteStorybookConfig['typescript']
 *     >
 * }} StorybookMainConfig
 */

/** @type {StorybookMainConfig} */
const config = {
    stories: [
        '../stories/**/*.stories.@(js|jsx|ts|tsx|mdx)',
        '../stories/**/*.mdx',
    ],
    addons: [
        // @storybook/addon-essentials already includes addon-docs,
        // addon-controls, addon-viewport, and addon-backgrounds.
        '@storybook/addon-essentials',
        '@storybook/addon-interactions',
        '@storybook/addon-a11y',
    ],
    core: {
        disableTelemetry: true,
    },
    framework: {
        name: '@storybook/react-vite',
        options: {},
    },
    typescript: async (baseConfig, options) => {
        const isCi = parseEnvFlag(process.env.CI)
        const forceDocgen = parseEnvFlag(process.env.STORYBOOK_DOCGEN)
        const isFastBuild =
            process.env.npm_lifecycle_event === 'build-storybook:fast'
        const isDev = options?.configType === 'DEVELOPMENT'
        const skipDocgen = !isCi && !forceDocgen && (isFastBuild || isDev)
        return {
            ...baseConfig,
            // Skip react-docgen-typescript during local dev and local
            // `build-storybook:fast` (override with STORYBOOK_DOCGEN=1).
            // Production, Chromatic, and CI runs always keep full TS prop tables.
            reactDocgen: skipDocgen ? false : 'react-docgen-typescript',
            reactDocgenTypescriptOptions: {
                shouldExtractLiteralValuesFromEnum: true,
                propFilter: (prop) =>
                    prop.parent
                        ? !/node_modules/.test(prop.parent.fileName)
                        : true,
            },
        }
    },
    docs: {
        autodocs: 'tag',
    },
    viteFinal: async (config) => {
        if (config.resolve) {
            config.resolve.alias = {
                ...config.resolve.alias,
                '@juspay/blend-design-system': path.resolve(
                    __dirname,
                    '../../../packages/blend/lib/main.ts'
                ),
            }
        }
        config.build = {
            ...config.build,
            reportCompressedSize: false,
        }
        return config
    },
}
module.exports = config
