import { describe, expect, it, vi } from 'vitest'
import { DateFormatPreset } from '../../../lib/components/DateRangePicker/types'
import { formatDateRangeWithConfig } from '../../../lib/components/DateRangePicker/utils'

describe('DateRangePicker trigger presets in a configured time zone', () => {
    const range = {
        startDate: new Date('2026-01-01T07:55:00Z'),
        endDate: new Date('2026-01-01T08:05:00Z'),
    }
    const timezone = 'America/Los_Angeles'

    it.each([
        [DateFormatPreset.SHORT_RANGE, 'Dec 31 2025 - Jan 1 2026'],
        [
            DateFormatPreset.MEDIUM_RANGE,
            'Dec 31 - Jan 1 2026, 11:55 PM - 12:05 AM',
        ],
        [
            DateFormatPreset.LONG_RANGE,
            'Dec 31 2025, 11:55 PM - Jan 1 2026, 12:05 AM',
        ],
        [DateFormatPreset.SHORT_SINGLE, 'Dec 31 2025, 11:55 PM'],
        [DateFormatPreset.MEDIUM_SINGLE, 'December 31, 2025, 11:55 PM'],
        [DateFormatPreset.LONG_SINGLE, 'December 31st, 2025, 11:55 PM'],
        [DateFormatPreset.ISO_RANGE, '2025-12-31 - 2026-01-01 23:55 - 00:05'],
        [
            DateFormatPreset.US_RANGE,
            '12/31/2025 - 01/01/2026 11:55 PM - 12:05 AM',
        ],
    ])('uses the configured calendar fields for %s', (preset, expected) => {
        expect(
            formatDateRangeWithConfig(
                range,
                {
                    preset,
                    includeTime: preset !== DateFormatPreset.SHORT_RANGE,
                },
                timezone
            )
        ).toBe(expected)
    })

    it('compresses a range that is on one local day but two UTC days', () => {
        expect(
            formatDateRangeWithConfig(
                {
                    startDate: new Date('2026-01-01T23:55:00Z'),
                    endDate: new Date('2026-01-02T00:05:00Z'),
                },
                { preset: DateFormatPreset.SHORT_RANGE },
                'Asia/Kolkata'
            )
        ).toBe('Jan 2 2026')
    })

    it('keeps locale overrides and the custom callback contract', () => {
        expect(
            formatDateRangeWithConfig(
                range,
                { preset: DateFormatPreset.MEDIUM_SINGLE, locale: 'fr-FR' },
                timezone
            )
        ).toBe('décembre 31, 2025')

        const customFormat = vi.fn<
            (value: { startDate: Date; endDate?: Date }) => string
        >(() => 'custom')
        expect(
            formatDateRangeWithConfig(
                range,
                {
                    preset: DateFormatPreset.CUSTOM,
                    customFormat,
                    locale: 'fr-FR',
                },
                timezone
            )
        ).toBe('custom')
        expect(customFormat.mock.calls[0]?.[0]).toBe(range)
    })
})
