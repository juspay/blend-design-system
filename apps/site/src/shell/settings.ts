import { createContext, useContext } from 'react'
import type { Theme } from '@juspay/blend-design-system'
import type { DemoLocale } from '../i18n/locales'

export type Brand = 'euler' | 'jusbiz'
export const BRANDS: { value: Brand; label: string }[] = [
    { value: 'euler', label: 'Euler' },
    { value: 'jusbiz', label: 'Jusbiz' },
]

type Settings = {
    theme: Theme
    setTheme: (theme: Theme) => void
    brand: Brand
    setBrand: (brand: Brand) => void
    locale: DemoLocale
    setLocale: (locale: DemoLocale) => void
}

export const SettingsContext = createContext<Settings | null>(null)

export const useSettings = () => {
    const settings = useContext(SettingsContext)
    if (!settings) throw new Error('useSettings needs SiteTheme above it.')
    return settings
}
