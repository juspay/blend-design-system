import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '../../test-utils'
import DateRangePicker from '../../../lib/components/DateRangePicker/DateRangePicker'
import TimeSelector from '../../../lib/components/DateRangePicker/TimeSelector'
import type { TimeSelectorHandle } from '../../../lib/components/DateRangePicker/TimeSelector'
import {
    getRangeBoundsError,
    handleDateInputChange,
    validateDateInput,
} from '../../../lib/components/DateRangePicker/utils'

describe('validateDateInput rejects impossible calendar dates', () => {
    it.each(['31/02/2026', '29/02/2026', '31/04/2026', '00/01/2026'])(
        'rejects %s',
        (value) => {
            expect(validateDateInput(value, 'dd/MM/yyyy').isValid).toBe(false)
        }
    )

    it.each(['28/02/2026', '29/02/2028', '30/04/2026', '31/12/2026'])(
        'accepts %s',
        (value) => {
            expect(validateDateInput(value, 'dd/MM/yyyy').isValid).toBe(true)
        }
    )
})

describe('handleDateInputChange clamps the time against the typed date', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        vi.setSystemTime(new Date(2026, 2, 10, 10, 30, 0))
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('caps the end time at now when today is typed with disableFutureDates', () => {
        const result = handleDateInputChange(
            '10/03/2026',
            'dd/MM/yyyy',
            {
                startDate: new Date(2026, 2, 1, 0, 0),
                endDate: new Date(2026, 2, 5, 23, 59),
            },
            '23:59',
            false,
            true,
            false
        )

        const end = result.updatedRange?.endDate
        expect(end?.getDate()).toBe(10)
        expect(end?.getHours()).toBe(10)
        expect(end?.getMinutes()).toBe(30)
    })

    it('keeps 23:59 when a past date is typed with disableFutureDates', () => {
        const result = handleDateInputChange(
            '05/03/2026',
            'dd/MM/yyyy',
            {
                startDate: new Date(2026, 2, 1, 0, 0),
                endDate: new Date(2026, 2, 4, 23, 59),
            },
            '23:59',
            false,
            true,
            false
        )

        expect(result.updatedRange?.endDate?.getHours()).toBe(23)
        expect(result.updatedRange?.endDate?.getMinutes()).toBe(59)
    })
})

describe('getRangeBoundsError', () => {
    const range = {
        startDate: new Date(2026, 11, 1, 0, 0),
        endDate: new Date(2026, 11, 11, 23, 59),
    }

    it('flags a range longer than maxRangeDays', () => {
        expect(getRangeBoundsError(range, undefined, undefined, 3)).toBe(
            'max-range-days'
        )
    })

    it('allows a range of exactly maxRangeDays calendar days', () => {
        expect(getRangeBoundsError(range, undefined, undefined, 11)).toBeNull()
    })

    it('flags a start before minDate', () => {
        expect(getRangeBoundsError(range, new Date(2026, 11, 2))).toBe(
            'before-min-date'
        )
    })

    it('flags an end after maxDate', () => {
        expect(
            getRangeBoundsError(range, undefined, new Date(2026, 11, 10))
        ).toBe('after-max-date')
    })

    it('passes a range inside every bound', () => {
        expect(
            getRangeBoundsError(
                range,
                new Date(2026, 11, 1),
                new Date(2026, 11, 11),
                30
            )
        ).toBeNull()
    })
})

describe('TimeSelector flags an unparseable typed time', () => {
    const renderSelector = (onValidityChange = vi.fn(), onChange = vi.fn()) => {
        const ref = React.createRef<TimeSelectorHandle>()
        render(
            <TimeSelector
                ref={ref}
                value="09:00"
                onChange={onChange}
                onValidityChange={onValidityChange}
                disablePastDates={false}
                disableFutureDates={false}
                today={new Date(2025, 8, 20, 10, 7)}
                isStart={true}
                selectedRange={{ startDate: new Date(2025, 8, 15) }}
                aria-label="Start time"
            />
        )
        return { ref, onValidityChange, onChange }
    }

    it('keeps the typed text, reports invalid and does not commit', () => {
        const { ref, onValidityChange, onChange } = renderSelector()
        const input = screen.getByRole('textbox', { name: 'Start time' })

        fireEvent.change(input, { target: { value: '25:00' } })

        expect(ref.current?.commitPendingInput()).toBeUndefined()
        expect(onChange).not.toHaveBeenCalled()
        expect(input).toHaveValue('25:00')
        expect(onValidityChange).toHaveBeenLastCalledWith(false)
    })

    it('reports valid on unmount so a hidden field cannot block Apply', () => {
        const onValidityChange = vi.fn()
        const { unmount } = render(
            <TimeSelector
                value="09:00"
                onChange={vi.fn()}
                onValidityChange={onValidityChange}
                disablePastDates={false}
                disableFutureDates={false}
                today={new Date(2025, 8, 20, 10, 7)}
                isStart={false}
                selectedRange={{
                    startDate: new Date(2025, 8, 15),
                    endDate: new Date(2025, 8, 16),
                }}
                aria-label="End time"
            />
        )
        fireEvent.change(screen.getByRole('textbox', { name: 'End time' }), {
            target: { value: '25:00' },
        })
        expect(onValidityChange).toHaveBeenLastCalledWith(false)

        unmount()

        expect(onValidityChange).toHaveBeenLastCalledWith(true)
    })

    it('reports valid again once a parseable time is typed', () => {
        const { onValidityChange } = renderSelector()
        const input = screen.getByRole('textbox', { name: 'Start time' })

        fireEvent.change(input, { target: { value: '25:00' } })
        fireEvent.change(input, { target: { value: '3:45 PM' } })

        expect(onValidityChange).toHaveBeenLastCalledWith(true)
    })
})

describe('DateRangePicker disables Apply for typed input the calendar would refuse', () => {
    const openPicker = async (
        props: Partial<React.ComponentProps<typeof DateRangePicker>> = {}
    ) => {
        const { user } = render(
            <DateRangePicker
                value={{
                    startDate: new Date(2026, 11, 1, 0, 0),
                    endDate: new Date(2026, 11, 2, 23, 59),
                }}
                onChange={vi.fn()}
                showDateTimePicker
                {...props}
            />
        )
        await user.click(
            screen.getByRole('button', { name: /date range picker/i })
        )
        await waitFor(() => {
            expect(screen.getByText('Apply')).toBeInTheDocument()
        })
    }

    const applyButton = () => screen.getByText('Apply').closest('button')

    it('enables Apply for a range inside maxRangeDays', async () => {
        await openPicker({ maxRangeDays: 3 })
        expect(applyButton()).not.toBeDisabled()
    })

    it('disables Apply when a typed range exceeds maxRangeDays', async () => {
        await openPicker({ maxRangeDays: 3 })
        const [, endInput] = screen.getAllByPlaceholderText('DD/MM/YYYY')

        fireEvent.change(endInput, { target: { value: '11/12/2026' } })

        await waitFor(() => expect(applyButton()).toBeDisabled())
    })

    it('disables Apply when a typed date is after maxDate', async () => {
        await openPicker({ maxDate: new Date(2026, 11, 5) })
        const [, endInput] = screen.getAllByPlaceholderText('DD/MM/YYYY')

        fireEvent.change(endInput, { target: { value: '08/12/2026' } })

        await waitFor(() => expect(applyButton()).toBeDisabled())
    })

    it('disables Apply while a typed time is invalid', async () => {
        await openPicker()
        const startTime = screen.getByRole('textbox', { name: 'Start time' })

        fireEvent.change(startTime, { target: { value: '25:00' } })

        await waitFor(() => expect(applyButton()).toBeDisabled())
    })
})
