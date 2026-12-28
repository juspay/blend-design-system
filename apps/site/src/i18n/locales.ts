/**
 * The languages the site can show Blend in.
 *
 * Blend ships English and a typed list of keys, but no translations. Those live
 * here, as they would in a consumer's app. A key missing from a dictionary falls
 * back to Blend's English.
 */
import {
    createTranslator,
    type BlendMessageOverrides,
} from '@juspay/blend-design-system'
import type { BlendTranslate } from '../lib/blendInternals'
import { pseudoTranslate } from './pseudo'

/**
 * Not a real BCP 47 tag, but a sentinel for the pseudo-locale option. The
 * provider still receives a real locale, so `Intl` has data to format dates and
 * numbers with.
 */
const PSEUDO_LOCALE = 'pseudo'

export type DemoLocale =
    | 'en-US'
    | 'fr-FR'
    | 'ja-JP'
    | 'de-DE'
    | 'ar-EG'
    | typeof PSEUDO_LOCALE

type DemoLocaleOption = {
    value: DemoLocale
    label: string
    /** Why this option is worth looking at. */
    note: string
}

export const DEMO_LOCALES: DemoLocaleOption[] = [
    {
        value: 'en-US',
        label: 'English (US)',
        note: "Blend's built-in defaults — no dictionary involved",
    },
    {
        value: 'fr-FR',
        label: 'Français',
        note: 'Full dictionary, plus day-first dates and comma decimals',
    },
    {
        value: 'ja-JP',
        label: '日本語',
        note: 'Full dictionary; CJK widths and a single plural category',
    },
    {
        value: 'de-DE',
        label: 'Deutsch',
        note: 'Partial dictionary — untranslated keys fall back to English',
    },
    {
        value: 'ar-EG',
        label: 'العربية',
        note: 'No dictionary; dates, digits and weekday order still localize',
    },
    {
        value: PSEUDO_LOCALE,
        label: 'Pseudo-locale',
        note: 'Brackets every resolved string — plain English means unmigrated',
    },
]

/** Downloaded only when someone picks the language. */
const DICTIONARIES: Partial<
    Record<DemoLocale, () => Promise<{ default: BlendMessageOverrides }>>
> = {
    'fr-FR': () => import('./french'),
    'ja-JP': () => import('./japanese'),
    'de-DE': () => import('./german'),
}

type Translator = BlendTranslate | undefined
const loaded = new Map<DemoLocale, Promise<Translator>>()

/**
 * The `t` to hand `ThemeProvider`, as a promise if its dictionary has to
 * download first.
 *
 * `undefined` for `en-US` and `ar-EG`: with no `t`, components render Blend's
 * English while dates, numbers and weekday order still follow `locale`.
 */
export const getTranslator = (
    locale: DemoLocale
): Translator | Promise<Translator> => {
    if (locale === PSEUDO_LOCALE) return pseudoTranslate
    const load = DICTIONARIES[locale]
    if (!load) return undefined
    // Cached because `use` needs the same promise on every render.
    let translator = loaded.get(locale)
    if (!translator) {
        translator = load().then(
            (module) => createTranslator(module.default),
            // English is better than no page at all.
            () => undefined
        )
        loaded.set(locale, translator)
    }
    return translator
}

/** The real BCP 47 tag to pass to `Intl`, resolving the pseudo sentinel. */
export const resolveIntlLocale = (locale: DemoLocale): string =>
    locale === PSEUDO_LOCALE ? 'en-US' : locale
