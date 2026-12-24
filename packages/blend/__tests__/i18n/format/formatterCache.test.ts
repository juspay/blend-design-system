import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    formatDateTime,
    getCurrencyFormat,
    getDateTimeFormat,
    getNumberFormat,
    getPluralRules,
    resetFormatterCache,
    resolveLocale,
} from '../../../lib/i18n/format/formatterCache'

describe('formatterCache', () => {
    beforeEach(() => {
        resetFormatterCache()
        vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('instance reuse', () => {
        it('returns the same date-time formatter for the same locale and preset', () => {
            // Constructing an Intl.DateTimeFormat costs roughly 15x what
            // formatting with one does, so identity here is the point.
            expect(getDateTimeFormat('en-US', 'month-long')).toBe(
                getDateTimeFormat('en-US', 'month-long')
            )
        })

        it('does not share a slot between distinct presets', () => {
            expect(getDateTimeFormat('en-US', 'month-long')).not.toBe(
                getDateTimeFormat('en-US', 'month-short')
            )
        })

        it('does not share a slot between distinct locales', () => {
            expect(getDateTimeFormat('en-US', 'month-long')).not.toBe(
                getDateTimeFormat('fr-FR', 'month-long')
            )
        })

        it('keys the number and plural caches the same way', () => {
            expect(getNumberFormat('en-US', 'integer')).toBe(
                getNumberFormat('en-US', 'integer')
            )
            expect(getNumberFormat('en-US', 'integer')).not.toBe(
                getNumberFormat('en-US', 'compact')
            )
            expect(getPluralRules('en-US')).toBe(getPluralRules('en-US'))
        })

        it('clears on reset', () => {
            const before = getDateTimeFormat('en-US', 'month-long')
            resetFormatterCache()
            expect(getDateTimeFormat('en-US', 'month-long')).not.toBe(before)
        })
    })

    describe('bad locale tags', () => {
        it('falls back rather than throwing, and warns once', () => {
            // locale arrives from a public prop typed string, and every caller
            // runs in the render phase, so a throw would white-screen the
            // consumer's subtree.
            expect(() =>
                getNumberFormat('not a locale', 'integer')
            ).not.toThrow()
            getNumberFormat('not a locale', 'integer')

            const fallbackWarnings = vi
                .mocked(console.warn)
                .mock.calls.filter(([message]) =>
                    String(message).includes('falling back')
                )
            expect(fallbackWarnings).toHaveLength(1)
        })

        it('still produces a usable formatter after falling back', () => {
            expect(
                getNumberFormat('not a locale', 'integer').format(1000)
            ).toBe('1,000')
        })
    })

    const warnings = () =>
        vi.mocked(console.warn).mock.calls.map(([message]) => String(message))

    describe('resolveLocale', () => {
        it('returns a usable tag unchanged and replaces a malformed one', () => {
            expect(resolveLocale('fr-FR')).toBe('fr-FR')
            expect(warnings()).toHaveLength(0)
            expect(resolveLocale('en_US')).toBe('en-US')
            expect(warnings()).toHaveLength(1)
        })
    })

    describe('bad timezones', () => {
        it('falls back to local time, blaming the timezone and not the locale', () => {
            const date = new Date(2025, 8, 1, 9, 30)

            expect(
                formatDateTime(date, 'en-US', 'time-12h', 'America/New_Yrok')
            ).toBe(formatDateTime(date, 'en-US', 'time-12h'))
            formatDateTime(date, 'en-US', 'date-abbr', 'America/New_Yrok')

            expect(warnings()).toHaveLength(1)
            expect(warnings()[0]).toContain('Unknown timezone')
        })
    })

    describe('machine timezone changes', () => {
        it('does not reuse a local formatter built in the previous zone', () => {
            const offset = vi.spyOn(Date.prototype, 'getTimezoneOffset')
            offset.mockReturnValue(0)
            const before = getDateTimeFormat('en-US', 'date-abbr')
            const pinned = getDateTimeFormat('en-US', 'month-short')
            expect(getDateTimeFormat('en-US', 'date-abbr')).toBe(before)

            offset.mockReturnValue(-330)
            expect(getDateTimeFormat('en-US', 'date-abbr')).not.toBe(before)
            expect(getDateTimeFormat('en-US', 'month-short')).toBe(pinned)
        })
    })

    describe('formatDateTime', () => {
        it('matches the toLocaleDateString output it replaced', () => {
            const date = new Date(2025, 8, 1)
            const shape = {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            } as const

            for (const locale of ['en-US', 'en-IN', 'fr-FR', 'ja-JP']) {
                expect(formatDateTime(date, locale, 'date-abbr')).toBe(
                    date.toLocaleDateString(locale, shape)
                )
            }
        })

        it('renders an invalid date rather than throwing', () => {
            expect(
                formatDateTime(new Date(NaN), 'fr-FR', 'date-abbr', 'UTC')
            ).toBe('Invalid Date')
        })

        it('names the local month, unlike the UTC-pinned reference presets', () => {
            const resolved = getDateTimeFormat(
                'en-US',
                'month-short-local',
                'Asia/Kolkata'
            ).resolvedOptions()
            expect(resolved.timeZone).not.toBe('UTC')

            // Local midnight on the 1st: the UTC-pinned preset says "Aug" for
            // this in any zone east of UTC.
            const first = new Date(2025, 8, 1)
            expect(formatDateTime(first, 'en-US', 'month-short-local')).toBe(
                'Sep'
            )
            // Explicit zones, so this holds on a UTC runner too.
            const midnightIst = new Date('2025-08-31T18:30:00Z')
            expect(
                formatDateTime(
                    midnightIst,
                    'en-US',
                    'month-short-local',
                    'Asia/Kolkata'
                )
            ).toBe('Sep')
        })
    })

    describe('getCurrencyFormat', () => {
        it('groups by locale and never derives the currency from it', () => {
            const inIndia = getCurrencyFormat('en-IN', 'INR').format(1234567.5)
            const inUs = getCurrencyFormat('en-US', 'INR').format(1234567.5)

            expect(inIndia).toContain('12,34,567.50')
            expect(inUs).toContain('1,234,567.50')
            expect(inUs).toContain('₹')
            expect(getCurrencyFormat('en-US', 'INR')).toBe(
                getCurrencyFormat('en-US', 'INR')
            )
        })

        it('surfaces a bad currency code instead of reporting a bad locale', () => {
            expect(() => getCurrencyFormat('en-US', 'NOPE')).toThrow(RangeError)
            expect(warnings()).toHaveLength(0)
        })
    })

    describe('presets', () => {
        it('pins month and weekday formatters to UTC', () => {
            // Asserted on resolvedOptions rather than behaviourally: CI runners
            // are UTC, so a behavioural timezone test would pass vacuously
            // while this holds everywhere.
            expect(
                getDateTimeFormat('en-US', 'month-long').resolvedOptions()
                    .timeZone
            ).toBe('UTC')
            expect(
                getDateTimeFormat('en-US', 'weekday-short').resolvedOptions()
                    .timeZone
            ).toBe('UTC')
        })

        it('formats numbers structurally as expected', () => {
            expect(getNumberFormat('en-US', 'integer').format(1234)).toBe(
                '1,234'
            )
            expect(getNumberFormat('de-DE', 'decimal-2').format(1.5)).toMatch(
                /1,50/
            )
            expect(getNumberFormat('en-US', 'compact').format(1500)).toMatch(
                /1\.5K/
            )
        })
    })
})
