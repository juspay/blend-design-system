import { useMemo, type ComponentProps, type ReactNode } from 'react'
import { Theme, ThemeProvider } from '@juspay/blend-design-system'
import {
    DEMO_LOCALES,
    getTranslatorForLocale,
    resolveIntlLocale,
} from '../i18n/translations'
import { useStoredState } from '../lib/useStoredState'
import ALT_FOUNDATION_TOKENS from '../themes/AIT_FOUNDATION_TOKENS'
import HDFC_COMPONENT_TOKENS from '../themes/HDFC_COMPONENT_TOKENS'
import { SettingsContext, useSettings } from './settings'

const LOCALES = DEMO_LOCALES.map(({ value }) => value)

type SharedThemeProps = Omit<
    ComponentProps<typeof ThemeProvider>,
    'theme' | 'children'
>

const BRAND_PROPS: Record<'euler' | 'jusbiz', SharedThemeProps> = {
    euler: {},
    jusbiz: {
        foundationTokens: ALT_FOUNDATION_TOKENS,
        componentTokens: HDFC_COMPONENT_TOKENS,
    },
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
    const [locale, setLocale] = useStoredState('locale', LOCALES, 'en-US')

    const settings = useMemo(
        () => ({ theme, setTheme, brand, setBrand, locale, setLocale }),
        [theme, setTheme, brand, setBrand, locale, setLocale]
    )

    return (
        <SettingsContext.Provider value={settings}>
            <FixedTheme theme={theme}>{children}</FixedTheme>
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
    const translate = useMemo(() => getTranslatorForLocale(locale), [locale])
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
