import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '../../test-utils'
import SingleDatePicker from '../../../lib/components/SingleDatePicker/SingleDatePicker'

const SEP_15 = new Date(2025, 8, 15)

/**
 * The clear button's accessible name came from `PickerClearButton`'s own
 * English default, which SingleDatePicker never overrode, so it stayed
 * "Clear selection" under every locale after the rest of the picker was
 * migrated.
 */
describe('SingleDatePicker clear button locale (Accessibility)', () => {
    it('keeps the English name with no provider locale', () => {
        render(
            <SingleDatePicker value={SEP_15} onChange={() => {}} allowClear />
        )

        expect(
            screen.getByRole('button', { name: 'Clear selection' })
        ).toBeInTheDocument()
    })

    it('translates the name through the provider', () => {
        const t = (key: string) =>
            key === 'date-range-picker.a11y.clear-selection'
                ? 'Effacer la sélection'
                : undefined

        render(
            <SingleDatePicker value={SEP_15} onChange={() => {}} allowClear />,
            { providerProps: { locale: 'fr-FR', t } }
        )

        expect(
            screen.getByRole('button', { name: 'Effacer la sélection' })
        ).toBeInTheDocument()
    })
})

describe('SingleDatePicker with an unusable timezone', () => {
    // Issue #1890: `formatDate` built its own formatter, so a mistyped zone
    // threw during render.
    it('falls back to the local date instead of crashing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        render(
            <SingleDatePicker
                value={SEP_15}
                onChange={() => {}}
                timezone="America/New_Yrok"
            />
        )

        expect(screen.getByText('15/09/2025')).toBeInTheDocument()
        warn.mockRestore()
    })
})
