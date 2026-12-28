import {
    startTransition,
    Suspense,
    use,
    useMemo,
    type ComponentProps,
    type ReactNode,
} from 'react'
import { Theme, ThemeProvider } from '@juspay/blend-design-system'
import { DEMO_LOCALES, getTranslator, resolveIntlLocale } from '../i18n/locales'
import { useStoredState } from '../lib/useStoredState'
import { JUSBIZ_FOUNDATION_TOKENS } from '../themes/jusbiz'
import { SettingsContext, useSettings, type Brand } from './settings'

const LOCALES = DEMO_LOCALES.map(({ value }) => value)

type SharedThemeProps = Omit<
    ComponentProps<typeof ThemeProvider>,
    'theme' | 'children'
>

const BRAND_PROPS: Record<Brand, SharedThemeProps> = {
    euler: {},
    jusbiz: { foundationTokens: JUSBIZ_FOUNDATION_TOKENS },
}

/** Holds the reader's theme, brand and language, and applies them to the site. */
export const SiteTheme = ({ children }: { children: ReactNode }) => {
    const [theme, setTheme] = useStoredState(
        'theme',
        [Theme.LIGHT, Theme.DARK],
        Theme.LIGHT
    )
    const [brand, setBrand] = useStoredState(
        'brand',
        ['euler', 'jusbiz'],
        'euler'
    )
    const [locale, storeLocale] = useStoredState('locale', LOCALES, 'en-US')

    const settings = useMemo(
        () => ({
            theme,
            setTheme,
            brand,
            setBrand,
            locale,
            // Keeps the page up while the new language downloads.
            setLocale: (next: typeof locale) =>
                startTransition(() => storeLocale(next)),
        }),
        [theme, setTheme, brand, setBrand, locale, storeLocale]
    )

    return (
        <SettingsContext.Provider value={settings}>
            <Suspense>
                <FixedTheme theme={theme}>{children}</FixedTheme>
            </Suspense>
        </SettingsContext.Provider>
    )
}

/** The reader's brand and language, with light or dark mode set by the caller. */
export const FixedTheme = ({
    theme,
    children,
}: {
    theme: Theme
    children: ReactNode
}) => {
    const { brand, locale } = useSettings()
    const translator = getTranslator(locale)
    const translate =
        translator instanceof Promise ? use(translator) : translator
    return (
        <ThemeProvider
            {...BRAND_PROPS[brand]}
            theme={theme}
            locale={resolveIntlLocale(locale)}
            t={translate}
        >
            {children}
        </ThemeProvider>
    )
}
