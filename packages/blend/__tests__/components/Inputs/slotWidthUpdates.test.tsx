import React, { useState } from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { MockInstance } from 'vitest'
import { render, screen } from '../../test-utils'
import TextInput from '../../../lib/components/Inputs/TextInput/TextInput'
import SearchInput from '../../../lib/components/Inputs/SearchInput/SearchInput'
import UnitInput from '../../../lib/components/Inputs/UnitInput/UnitInput'
import DropdownInput from '../../../lib/components/Inputs/DropdownInput/DropdownInput'
import SearchInputV2 from '../../../lib/components/InputsV2/SearchInputV2/SearchInputV2'

// Records every numeric state update that sets the value the state already
// holds. React skips most of these in tests, but in a busy app each one can
// schedule an extra render, and enough of them hit the nested update limit.
const sameValueSets = vi.hoisted(() => ({ count: 0 }))

vi.mock('react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('react')>()
    function useStateSpy<S>(initial: S | (() => S)) {
        const [state, setState] = actual.useState(initial)
        const latest = actual.useRef(state)
        latest.current = state
        const spiedSetState = actual.useCallback(
            (next: React.SetStateAction<S>) => {
                if (
                    typeof next === 'number' &&
                    Object.is(next, latest.current)
                ) {
                    sameValueSets.count++
                }
                setState(next)
            },
            []
        )
        return [state, spiedSetState] as const
    }
    return { ...actual, default: actual, useState: useStateSpy }
})

const Slot = () => <span>slot</span>

type Harness = (value: string, onChange: (v: string) => void) => React.ReactNode

// Slots are created inline, as consumers usually write them, so they are new
// elements on every render.
const harnesses: Record<string, Harness> = {
    TextInput: (value, onChange) => (
        <TextInput
            label="Field"
            placeholder="Field"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            leftSlot={<Slot />}
            rightSlot={<Slot />}
        />
    ),
    SearchInput: (value, onChange) => (
        <SearchInput
            placeholder="Field"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            leftSlot={<Slot />}
            rightSlot={<Slot />}
        />
    ),
    SearchInputV2: (value, onChange) => (
        <SearchInputV2
            placeholder="Field"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            leftSlot={<Slot />}
            rightSlot={<Slot />}
        />
    ),
    UnitInput: (value, onChange) => (
        <UnitInput
            label="Field"
            placeholder="Field"
            value={value === '' ? undefined : Number(value)}
            onChange={(e) => onChange(e.target.value)}
            unit="kg"
            leftSlot={<Slot />}
            rightSlot={<Slot />}
        />
    ),
    DropdownInput: (value, onChange) => (
        <DropdownInput
            label="Field"
            placeholder="Field"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            slot={<Slot />}
            dropDownItems={[{ items: [{ label: 'One', value: 'one' }] }]}
        />
    ),
}

const Controlled = ({ harness }: { harness: Harness }) => {
    const [value, setValue] = useState('')
    return <>{harness(value, setValue)}</>
}

describe('Input slot width updates', () => {
    let offsetWidth: MockInstance

    beforeEach(() => {
        // jsdom has no layout: give every element a fixed, non-zero width.
        offsetWidth = vi
            .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
            .mockReturnValue(24)
    })
    afterEach(() => {
        offsetWidth.mockRestore()
    })

    it.each(Object.keys(harnesses))(
        '%s does not set an unchanged slot width while typing',
        async (name) => {
            const { user } = render(<Controlled harness={harnesses[name]} />)
            const input = screen.getByPlaceholderText('Field')
            await user.type(input, '1')

            sameValueSets.count = 0
            await user.type(input, '2345')

            expect(sameValueSets.count).toBe(0)
        }
    )

    it('still updates the padding when a slot width really changes', async () => {
        const { user } = render(<Controlled harness={harnesses.TextInput} />)
        const input = screen.getByPlaceholderText('Field')
        const padding = () =>
            parseFloat(getComputedStyle(input).paddingInlineStart)
        const startPadding = padding()
        expect(startPadding).toBeGreaterThan(24)

        offsetWidth.mockReturnValue(40)
        await user.type(input, 'a')

        expect(padding()).toBe(startPadding + 16)
    })
})
