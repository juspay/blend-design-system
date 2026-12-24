import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '../../test-utils'
import { declarationsOf } from '../Primitives/styleRules'
import Menu from '../../../lib/components/Menu/Menu'
import MultiSelect from '../../../lib/components/MultiSelect/MultiSelect'
import DropdownInput from '../../../lib/components/Inputs/DropdownInput/DropdownInput'
import MultiValueInput from '../../../lib/components/Inputs/MultiValueInput/MultiValueInput'
import NumberInput from '../../../lib/components/Inputs/NumberInput/NumberInput'
import SearchInput from '../../../lib/components/Inputs/SearchInput/SearchInput'
import TextInput from '../../../lib/components/Inputs/TextInput/TextInput'
import UnitInput from '../../../lib/components/Inputs/UnitInput/UnitInput'
import NumberInputV2 from '../../../lib/components/InputsV2/NumberInputV2/NumberInputV2'

const noop = () => {}

/** Nothing may hide the hint: no fade, no transparent focus colour. */
const expectVisiblePlaceholder = (input: HTMLElement) => {
    const base = declarationsOf(input, '::placeholder')
    expect(base?.color).toBeTruthy()

    for (const suffix of [
        '::placeholder',
        ':focus::placeholder',
        ':focus-visible::placeholder',
        ':focus-within::placeholder',
    ]) {
        const rule = declarationsOf(input, suffix)
        expect(rule?.opacity ?? '1').toBe('1')
        expect(rule?.color).not.toBe('transparent')
    }
}

describe('placeholder on focus', () => {
    it.each<[string, ReactElement]>([
        [
            'TextInput',
            <TextInput value="" placeholder="Hint" onChange={noop} />,
        ],
        [
            'SearchInput',
            <SearchInput value="" placeholder="Hint" onChange={noop} />,
        ],
        [
            'NumberInput',
            <NumberInput value={null} placeholder="Hint" onChange={noop} />,
        ],
        [
            'NumberInputV2',
            <NumberInputV2 value={null} placeholder="Hint" onChange={noop} />,
        ],
        [
            'UnitInput',
            <UnitInput
                value={undefined}
                unit="kg"
                placeholder="Hint"
                onChange={noop}
            />,
        ],
        [
            'DropdownInput',
            <DropdownInput
                value=""
                placeholder="Hint"
                onChange={noop}
                dropDownValue="a"
                dropDownItems={[{ items: [{ label: 'A', value: 'a' }] }]}
            />,
        ],
        [
            'MultiValueInput',
            <MultiValueInput value="" placeholder="Hint" onChange={noop} />,
        ],
    ])('%s keeps it visible', async (_name, element) => {
        const { user } = render(element)
        const input = screen.getByPlaceholderText('Hint')

        await user.click(input)

        expect(input).toHaveFocus()
        expectVisiblePlaceholder(input)
    })

    it('a searchable Menu opens focused with its hint visible', async () => {
        const { user } = render(
            <Menu
                trigger={<button type="button">Open</button>}
                items={[{ items: [{ label: 'Profile' }] }]}
                enableSearch
                searchPlaceholder="Find an item"
            />
        )
        await user.click(screen.getByRole('button', { name: 'Open' }))

        const input = await screen.findByPlaceholderText('Find an item')
        expect(input).toHaveFocus()
        expectVisiblePlaceholder(input)
    })

    it('a searchable MultiSelect opens focused with its hint visible', async () => {
        const { user } = render(
            <MultiSelect
                label="Fruit"
                placeholder="Fruit"
                items={[{ items: [{ label: 'Apple', value: 'apple' }] }]}
                selectedValues={[]}
                onChange={noop}
                enableSearch
                searchPlaceholder="Find a fruit"
            />
        )
        await user.click(screen.getByRole('button', { name: /fruit/i }))

        const input = await screen.findByPlaceholderText('Find a fruit')
        expect(input).toHaveFocus()
        expectVisiblePlaceholder(input)
    })
})
