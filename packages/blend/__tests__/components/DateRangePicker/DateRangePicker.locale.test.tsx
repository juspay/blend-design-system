import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../test-utils'
import DateRangePicker from '../../../lib/components/DateRangePicker/DateRangePicker'
import { DateFormatPreset } from '../../../lib/components/DateRangePicker/types'
import {
    CUSTOM_FORMAT_EXAMPLES,
    createCalendarMonthData,
    formatDate,
    formatDateDisplay,
    formatDateRangeWithConfig,
} from '../../../lib/components/DateRangePicker/utils'
import { resetFormatterCache } from '../../../lib/i18n/format/formatterCache'

/**
 * Regression cover for the calendar header reported on PR #1834: the grid's
 * weekday names followed the provider locale while the month heading above
 * them stayed English, because `createCalendarMonthData` resolved its month
 * name with no locale.
 *
 * The pair of header assertions is the point. The visible heading has to
 * follow the locale AND the `data-id` attribute built from the same month has
 * to not, because consumer selectors and analytics match on it.
 */
describe('DateRangePicker locale', () => {
    const JUNE = new Date(2025, 5, 15)

    const openCalendar = async (
        locale: string,
        t?: (key: string) => string
    ) => {
        const { user } = render(
            <DateRangePicker
                value={{ startDate: JUNE, endDate: JUNE }}
                onChange={() => {}}
            />,
            { providerProps: { locale, t } }
        )

        // The first `role="button"` is the preset select, which opens a
        // different popover; the calendar hangs off the trigger.
        await user.click(
            document.querySelector(
                '[data-element="datepicker-selector"]'
            ) as HTMLElement
        )

        const headers = await waitFor(() => {
            const found = document.querySelectorAll(
                '[data-element="month-year"]'
            )
            expect(found.length).toBeGreaterThan(0)
            return found
        })

        return Array.from(headers)
    }

    describe('createCalendarMonthData', () => {
        it('localizes monthLabel and pins monthName to English', () => {
            const fr = createCalendarMonthData(2025, 5, 0, 320, 'fr-FR')

            expect(fr.monthLabel).toBe('juin')
            expect(fr.monthName).toBe('June')
        })

        it('falls back to English for monthLabel when no locale is given', () => {
            const data = createCalendarMonthData(2025, 5, 0, 320)

            expect(data.monthLabel).toBe('June')
            expect(data.monthName).toBe('June')
        })
    })

    describe('calendar header', () => {
        it('renders the month heading in the provider locale', async () => {
            const headers = await openCalendar('fr-FR')

            expect(
                headers.some((node) =>
                    /juin\s+2025/i.test(node.textContent ?? '')
                )
            ).toBe(true)
            expect(
                headers.some((node) =>
                    /June\s+2025/.test(node.textContent ?? '')
                )
            ).toBe(false)
        })

        it('keeps the month-year data-id in English for selector stability', async () => {
            const headers = await openCalendar('fr-FR')

            const ids = headers.map((node) => node.getAttribute('data-id'))

            expect(ids).toContain('June 2025')
            expect(ids.some((id) => id?.includes('juin'))).toBe(false)
        })
    })

    describe('trigger', () => {
        it('localizes the default trigger text when no formatConfig is given', async () => {
            render(
                <DateRangePicker
                    value={{ startDate: JUNE, endDate: JUNE }}
                    onChange={() => {}}
                />,
                { providerProps: { locale: 'fr-FR' } }
            )

            const trigger = document.querySelector(
                '[data-element="datepicker-selector"]'
            ) as HTMLElement

            expect(trigger.getAttribute('aria-label')).toMatch(/juin/i)
        })

        it('keeps English when no locale is set on the provider', async () => {
            render(
                <DateRangePicker
                    value={{ startDate: JUNE, endDate: JUNE }}
                    onChange={() => {}}
                />
            )

            const trigger = document.querySelector(
                '[data-element="datepicker-selector"]'
            ) as HTMLElement

            expect(trigger.getAttribute('aria-label')).toMatch(/Jun/)
        })
    })

    describe('field labels', () => {
        // Reported from a screenshot: French weekday names in the grid with
        // English "Start" / "End" above the date inputs. These were bare JSX
        // text nodes, a shape the first audit's attribute-only grep missed.
        it('localizes the Start and End field labels', async () => {
            await openCalendar('fr-FR', (key) =>
                key === 'date-range-picker.label.start'
                    ? 'Début'
                    : key === 'date-range-picker.label.end'
                      ? 'Fin'
                      : undefined
            )

            await waitFor(() => {
                expect(screen.getByText('Début')).toBeInTheDocument()
            })
            expect(screen.queryByText('Start')).not.toBeInTheDocument()
        })

        it('falls back to English with no translator', async () => {
            await openCalendar('fr-FR')

            await waitFor(() => {
                expect(screen.getByText('Start')).toBeInTheDocument()
            })
        })
    })

    describe('footer', () => {
        // The desktop footer lives in `FooterControls` inside
        // DateRangePicker.tsx, a different component from the mobile drawer's
        // `components/ActionButtons.tsx`. Only the latter was migrated at
        // first, which left these two buttons English.
        //
        // Unlike the month heading above, these need a `t`: `locale` drives
        // `Intl` formatting, `t` supplies message text.
        const FRENCH: Record<string, string> = {
            'common.action.cancel': 'Annuler',
            'common.action.apply': 'Appliquer',
        }

        it('localizes the desktop Cancel and Apply buttons via the provider', async () => {
            await openCalendar('fr-FR', (key) => FRENCH[key])

            await waitFor(() => {
                expect(screen.getByText('Annuler')).toBeInTheDocument()
            })
            expect(screen.getByText('Appliquer')).toBeInTheDocument()
        })

        it('falls back to English with no translator', async () => {
            await openCalendar('fr-FR')

            await waitFor(() => {
                expect(screen.getByText('Cancel')).toBeInTheDocument()
            })
            expect(screen.getByText('Apply')).toBeInTheDocument()
        })
    })
})

describe('CUSTOM_FORMAT_EXAMPLES locale', () => {
    // January to June, because BUSINESS prints "Q1 2024" with no month name
    // for a range inside one quarter.
    const range = {
        startDate: new Date(2024, 0, 5),
        endDate: new Date(2024, 5, 9),
    }
    const { BUSINESS, MINIMAL } = CUSTOM_FORMAT_EXAMPLES
    const format = (config: typeof BUSINESS, locale?: string) =>
        formatDateRangeWithConfig(
            range,
            config,
            undefined,
            locale ? { locale } : undefined
        )

    it('stays English with no locale', () => {
        expect(format(BUSINESS)).toBe('Jan - Jun 2024')
        expect(format(MINIMAL)).toMatch(/^5 Jan\s+-\s+9 Jun$/)
    })

    it('names months in the provider locale', () => {
        expect(format(BUSINESS, 'fr-FR')).toMatch(/^janv\.? - juin 2024$/)
        expect(format(MINIMAL, 'fr-FR')).toMatch(/^5 janv\.?\s+-\s+9 juin$/)
    })

    it('lets config.locale beat the provider locale', () => {
        expect(format({ ...BUSINESS, locale: 'en-US' }, 'fr-FR')).toBe(
            'Jan - Jun 2024'
        )
    })
})

/**
 * Issue #1890: the trigger formatted through `toLocaleDateString`, which
 * throws during render on a malformed `locale` or `timezone` prop and took the
 * consumer's whole subtree down with it.
 */
describe('DateRangePicker with an unusable locale or timezone', () => {
    const range = {
        startDate: new Date(2025, 5, 15, 12),
        endDate: new Date(2025, 5, 20, 12),
    }
    const BAD_ZONE = 'America/New_Yrok'

    beforeEach(() => {
        resetFormatterCache()
        vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
        resetFormatterCache()
    })

    it.each([
        ['default trigger', {}],
        ['month granularity', { granularity: 'month' as const }],
        [
            'formatConfig',
            { formatConfig: { preset: DateFormatPreset.LONG_RANGE } },
        ],
    ])('renders the %s in English for a bad locale', (_, props) => {
        render(
            <DateRangePicker value={range} onChange={() => {}} {...props} />,
            { providerProps: { locale: 'en_US' } }
        )

        expect(screen.getByText(/Jun.*2025/)).toBeInTheDocument()
        expect(console.warn).toHaveBeenCalledWith(
            expect.stringContaining('Unknown locale "en_US"')
        )
    })

    it('renders in local time for a bad timezone', () => {
        render(
            <DateRangePicker
                value={range}
                onChange={() => {}}
                timezone={BAD_ZONE}
            />
        )

        expect(screen.getByText(/Jun 15, 2025, 12:00/)).toBeInTheDocument()
        expect(formatDate(range.startDate, 'dd/MM/yyyy HH:mm', BAD_ZONE)).toBe(
            '15/06/2025 12:00'
        )
    })

    it('still lets formatConfig.locale beat the provider locale', () => {
        const config = { preset: DateFormatPreset.MEDIUM_SINGLE }
        const provider = { locale: 'fr-FR' }

        expect(
            formatDateRangeWithConfig(range, config, undefined, provider)
        ).toContain('juin')
        expect(
            formatDateRangeWithConfig(
                range,
                { ...config, locale: 'de-DE' },
                undefined,
                provider
            )
        ).toContain('Juni')
    })

    it('shows an invalid date as text, as it always has', () => {
        const invalid = new Date(NaN)

        expect(
            formatDateDisplay({ startDate: invalid, endDate: invalid })
        ).toBe('Invalid Date, Invalid Date - Invalid Date, Invalid Date')
    })
})
