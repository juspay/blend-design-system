import { createContext, useContext } from 'react'
import type { Theme } from '@juspay/blend-design-system'
import type { DemoLocaleOption } from '../i18n/translations'

export type Brand = 'euler' | 'jusbiz'
export const BRANDS: { value: Brand; label: string }[] = [
    { value: 'euler', label: 'Euler' },
    { value: 'jusbiz', label: 'Jusbiz' },
]

type Locale = DemoLocaleOption['value']

type Settings = {
    theme: Theme
    setTheme: (theme: Theme) => void
    brand: Brand
    setBrand: (brand: Brand) => void
    locale: Locale
    setLocale: (locale: Locale) => void
}

export const SettingsContext = createContext<Settings | null>(null)

export const useSettings = () => {
    const settings = useContext(SettingsContext)
    if (!settings) throw new Error('useSettings needs SiteTheme above it.')
    return settings
}
