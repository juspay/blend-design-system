import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '../../test-utils'
import DateRangePicker from '../../../lib/components/DateRangePicker/DateRangePicker'
import {
    createDateInTimezone,
    formatDate,
} from '../../../lib/components/DateRangePicker/utils'

type PickerProps = React.ComponentProps<typeof DateRangePicker>

const DECEMBER_RANGE = () => ({
    startDate: new Date(2026, 11, 1, 0, 0),
    endDate: new Date(2026, 11, 2, 23, 59),
})

// fireEvent only, so these also run under fake timers.
const openPicker = (props: Partial<PickerProps> = {}) => {
    const onChange = vi.fn()
    const utils = render(
        <DateRangePicker
            value={DECEMBER_RANGE()}
            onChange={onChange}
            showDateTimePicker
            {...props}
        />
    )
    fireEvent.click(screen.getByRole('button', { name: /date range picker/i }))
    return { onChange, ...utils }
}

const applyButton = () => screen.getByText('Apply').closest('button')!
const dateInputs = () => screen.getAllByPlaceholderText('DD/MM/YYYY')
const type = (input: HTMLElement, value: string) =>
    fireEvent.change(input, { target: { value } })

// Day cells load asynchronously and hold only the day number, so match on the
// full date in their label.
const clickDay = async (day: number) => {
    const label = `December ${day}, 2026`
    const cell = await waitFor(() => {
        const match = Array.from(
            document.querySelectorAll('[data-element="days"]')
        ).find((el) => el.getAttribute('aria-label')?.includes(label))
        if (!match) throw new Error(`No day cell for ${label}`)
        return match
    })
    fireEvent.click(cell)
}

// Worker threads cannot change TZ, so use the two extreme offsets: whatever
// zone the tests run in, at least one of them is on a different calendar day.
describe.each(['Pacific/Kiritimati', 'Etc/GMT+12'])(
    'DateRangePicker bounds with timezone=%s',
    (timezone) => {
        const zonedRange = () => ({
            startDate: createDateInTimezone(timezone, 2026, 11, 2, 0, 0),
            endDate: createDateInTimezone(timezone, 2026, 11, 4, 23, 59),
        })

        it('accepts calendar clicks that sit exactly on every bound', async () => {
            openPicker({
                timezone,
                value: {
                    startDate: createDateInTimezone(timezone, 2026, 11, 3),
                    endDate: createDateInTimezone(timezone, 2026, 11, 3, 23),
                },
                minDate: new Date(2026, 11, 2),
                maxDate: new Date(2026, 11, 4),
                maxRangeDays: 3,
            })
            await clickDay(2)
            await clickDay(4)

            expect(applyButton()).not.toBeDisabled()
        })

        it('accepts a typed range that sits exactly on every bound', () => {
            openPicker({
                timezone,
                value: {
                    startDate: createDateInTimezone(timezone, 2026, 11, 3),
                    endDate: createDateInTimezone(
                        timezone,
                        2026,
                        11,
                        3,
                        23,
                        59
                    ),
                },
                minDate: new Date(2026, 11, 2),
                maxDate: new Date(2026, 11, 4),
                maxRangeDays: 3,
            })
            type(dateInputs()[0], '02/12/2026')
            type(dateInputs()[1], '04/12/2026')

            expect(applyButton()).not.toBeDisabled()
        })

        it('rejects a typed end one day past maxDate', () => {
            openPicker({
                timezone,
                value: zonedRange(),
                maxDate: new Date(2026, 11, 4),
            })
            type(dateInputs()[1], '05/12/2026')

            expect(applyButton()).toBeDisabled()
        })

        it('applies the typed day in that timezone and keeps the time', () => {
            const { onChange } = openPicker({ timezone, value: zonedRange() })
            type(dateInputs()[0], '01/12/2026')
            type(dateInputs()[1], '06/12/2026')
            fireEvent.click(applyButton())

            const applied = onChange.mock.calls[0][0]
            const format = 'dd/MM/yyyy HH:mm'
            expect(formatDate(applied.endDate, format, timezone)).toBe(
                '06/12/2026 23:59'
            )
            expect(formatDate(applied.startDate, 'dd/MM/yyyy', timezone)).toBe(
                '01/12/2026'
            )
        })
    }
)

describe('DateRangePicker with an emptied date field', () => {
    it.each([
        ['start', 0],
        ['end', 1],
    ])('disables Apply when the %s date is cleared', (_label, index) => {
        openPicker()
        type(dateInputs()[index], '')

        expect(applyButton()).toBeDisabled()
        expect(dateInputs()[index]).toHaveAccessibleDescription('Enter a date')
    })

    it('disables Apply for a cleared single date', () => {
        openPicker({
            isSingleDatePicker: true,
            value: { startDate: new Date(2026, 11, 1) },
        })
        type(dateInputs()[0], '')

        expect(applyButton()).toBeDisabled()
    })

    it('re-enables Apply once a date is typed again', () => {
        openPicker()
        type(dateInputs()[1], '')
        type(dateInputs()[1], '03/12/2026')

        expect(applyButton()).not.toBeDisabled()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('recovers from an invalid start date when the calendar is used', async () => {
        openPicker()
        type(dateInputs()[0], '31/02/2026')
        expect(applyButton()).toBeDisabled()

        await clickDay(10)
        await clickDay(12)

        expect(applyButton()).not.toBeDisabled()
    })
})

describe('DateRangePicker typed time when its limits change', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        vi.setSystemTime(new Date(2026, 2, 10, 10, 30, 0))
    })
    afterEach(() => {
        vi.useRealTimers()
    })

    const todayRange = () => ({
        startDate: new Date(2026, 2, 8, 0, 0),
        endDate: new Date(2026, 2, 10, 10, 0),
    })

    it('accepts and applies the typed time once the date allows it', () => {
        const { onChange } = openPicker({
            disableFutureDates: true,
            value: todayRange(),
        })
        const endTime = screen.getByRole('textbox', { name: 'End time' })
        type(endTime, '23:00')
        fireEvent.blur(endTime)
        act(() => void vi.advanceTimersByTime(200))
        expect(applyButton()).toBeDisabled()

        type(dateInputs()[1], '09/03/2026')
        expect(applyButton()).not.toBeDisabled()

        fireEvent.click(applyButton())
        const { endDate } = onChange.mock.calls[0][0]
        expect(endDate).toEqual(new Date(2026, 2, 9, 23, 0))
    })

    it('does not flag an untouched time when the clock moves past it', () => {
        const props: PickerProps = {
            disablePastDates: true,
            value: {
                startDate: new Date(2026, 2, 10, 10, 30),
                endDate: new Date(2026, 2, 12, 23, 59),
            },
        }
        const { rerender } = openPicker(props)
        act(() => void vi.advanceTimersByTime(120_000))
        rerender(<DateRangePicker {...props} showDateTimePicker />)

        expect(applyButton()).not.toBeDisabled()
    })
})

describe('DateRangePicker explains why Apply is disabled (Accessibility)', () => {
    it('describes the time field with a message that exists', async () => {
        openPicker()
        const startTime = screen.getByRole('textbox', { name: 'Start time' })
        type(startTime, '25:00')

        await waitFor(() =>
            expect(startTime).toHaveAccessibleDescription('Invalid time')
        )
        expect(screen.getByRole('alert')).toHaveTextContent('Invalid time')
    })

    it.each([
        [
            'before minDate',
            { minDate: new Date(2026, 11, 1) },
            0,
            '20/11/2026',
            'Date is before the earliest allowed date',
        ],
        [
            'after maxDate',
            { maxDate: new Date(2026, 11, 5) },
            1,
            '08/12/2026',
            'Date is after the latest allowed date',
        ],
        [
            'over maxRangeDays',
            { maxRangeDays: 3 },
            1,
            '11/12/2026',
            'Range can be at most 3 days',
        ],
        [
            'that ends before it starts',
            { maxRangeDays: 3 },
            1,
            '01/11/2026',
            'End is before the start',
        ],
    ])('announces a typed range %s', (_label, props, index, value, message) => {
        openPicker(props)
        type(dateInputs()[index], value)

        expect(applyButton()).toBeDisabled()
        expect(screen.getByRole('alert')).toHaveTextContent(message)
    })
})

describe('DateRangePicker range that was already committed out of bounds', () => {
    const sevenDays = () => ({
        startDate: new Date(2026, 11, 1, 0, 0),
        endDate: new Date(2026, 11, 7, 23, 59),
    })

    it('lets the user adjust only the time', () => {
        const { onChange } = openPicker({
            maxRangeDays: 3,
            value: sevenDays(),
        })
        expect(applyButton()).not.toBeDisabled()

        type(screen.getByRole('textbox', { name: 'Start time' }), '9:15 AM')
        fireEvent.click(applyButton())

        expect(onChange.mock.calls[0][0].startDate).toEqual(
            new Date(2026, 11, 1, 9, 15)
        )
    })

    it('still enforces the limit once a day changes', () => {
        openPicker({ maxRangeDays: 3, value: sevenDays() })
        type(dateInputs()[1], '06/12/2026')

        expect(applyButton()).toBeDisabled()
    })
})

describe('DateRangePicker month granularity bounds', () => {
    it('keeps a month selectable when minDate falls inside it', () => {
        openPicker({
            granularity: 'month',
            minDate: new Date(2026, 8, 15),
            value: {
                startDate: new Date(2026, 9, 1),
                endDate: new Date(2026, 9, 31),
            },
        })
        const cell = (name: RegExp) => screen.getByRole('gridcell', { name })
        fireEvent.click(cell(/^Sep\w* 2026/))
        fireEvent.click(cell(/^Oct\w* 2026/))

        expect(applyButton()).not.toBeDisabled()
    })
})
