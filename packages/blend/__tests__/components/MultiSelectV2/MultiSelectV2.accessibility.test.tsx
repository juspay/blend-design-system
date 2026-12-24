import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '../../test-utils'
import { axe } from 'jest-axe'
import userEvent from '@testing-library/user-event'
import {
    MultiSelectV2,
    MultiSelectV2Variant,
} from '../../../lib/components/MultiSelectV2'

const createItems = () => [
    {
        groupLabel: 'Options',
        items: [
            { label: 'Option 1', value: 'opt1' },
            { label: 'Option 2', value: 'opt2', disabled: true },
        ],
    },
]

const createItemsWithSubMenus = () => [
    {
        groupLabel: 'Nested',
        items: [
            {
                label: 'Parent A',
                value: 'parent-a',
                subMenu: [
                    { label: 'Child A1', value: 'child-a1' },
                    { label: 'Child A2', value: 'child-a2' },
                ],
            },
            { label: 'Plain option', value: 'plain' },
        ],
        showSeparator: true,
    },
]

/**
 * Axe helper for opened popups: Radix portals render outside the test
 * container, so the container subtree misses the popup entirely. Scan
 * document.body instead; the `region` landmark rule is disabled because
 * portaled content sits outside any landmark in the jsdom document.
 */
const axePopup = () =>
    axe(document.body, { rules: { region: { enabled: false } } })

describe('MultiSelectV2 Accessibility', () => {
    it('passes axe checks in default state', async () => {
        const { container } = render(
            <MultiSelectV2
                label="Select options"
                placeholder="Select options"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        expect(await axe(container)).toHaveNoViolations()
    })

    it('passes axe checks when opened', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Select options"
                placeholder="Select options"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        await user.click(
            screen.getByRole('combobox', { name: /select options/i })
        )
        await waitFor(() => {
            expect(screen.getByRole('listbox')).toBeInTheDocument()
        })

        expect(await axePopup()).toHaveNoViolations()
    })

    it('trigger has role combobox and aria-expanded', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Select"
                placeholder="Select"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        const trigger = screen.getByRole('combobox', { name: /select/i })
        expect(trigger).toHaveAttribute('aria-expanded', 'false')

        await user.click(trigger)
        await waitFor(() => {
            expect(trigger).toHaveAttribute('aria-expanded', 'true')
        })
    })

    it('menu has role listbox and aria-multiselectable', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Select"
                placeholder="Select"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        await user.click(screen.getByRole('combobox', { name: /select/i }))
        const listbox = await screen.findByRole('listbox')
        expect(listbox).toHaveAttribute('aria-multiselectable', 'true')
    })

    it('meets WCAG standards when menuFooter is provided', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Select"
                placeholder="Select"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
                menuFooter={<button onClick={() => {}}>Create new</button>}
            />
        )
        await user.click(screen.getByRole('combobox', { name: /select/i }))
        expect(await axePopup()).toHaveNoViolations()
    })

    it('passes axe checks when opened with submenus (menu contract)', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Nested list"
                placeholder="Select"
                items={createItemsWithSubMenus()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        // A dropdown containing submenus keeps the Radix menu contract
        const trigger = screen.getByRole('combobox', { name: /nested list/i })
        expect(trigger).toHaveAttribute('aria-haspopup', 'menu')

        await user.click(trigger)

        const subTrigger = await screen.findByRole('menuitem', {
            name: /parent a/i,
        })
        expect(subTrigger).toHaveAttribute('aria-haspopup', 'menu')
        expect(subTrigger).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByRole('menuitem', { name: /plain option/i }))

        // Menu-mode popups are not multiselectable listboxes
        expect(screen.queryByRole('listbox')).toBeNull()

        expect(await axePopup()).toHaveNoViolations()
    }, 10000)

    it('exposes the combobox/listbox contract on the trigger and popup', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Contract check"
                placeholder="Select"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        const trigger = screen.getByRole('combobox', {
            name: /contract check/i,
        })
        expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
        expect(trigger).toHaveAttribute('aria-expanded', 'false')
        expect(trigger).not.toHaveAttribute('aria-controls')

        await user.click(trigger)

        expect(trigger).toHaveAttribute('aria-expanded', 'true')
        const controlsId = trigger.getAttribute('aria-controls')
        expect(controlsId).toBeTruthy()

        const listbox = await screen.findByRole('listbox')
        expect(listbox).toHaveAttribute('id', controlsId as string)
        // The popup listbox is named by the same label as the combobox
        expect(listbox.getAttribute('aria-labelledby')).toBe(
            trigger.getAttribute('aria-labelledby')
        )
    })

    it('passes axe checks when opened with an empty list', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Empty list"
                placeholder="Select"
                items={[]}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        await user.click(screen.getByRole('combobox', { name: /empty list/i }))

        const listbox = await screen.findByRole('listbox')
        expect(listbox).toBeInTheDocument()
        // The popup is portaled out of `container`; scan the document.
        expect(await axePopup()).toHaveNoViolations()
    })

    it('names the combobox from the placeholder when no label is given', () => {
        render(
            <MultiSelectV2
                placeholder="Standalone picker"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        // A combobox cannot be named from content, so the placeholder is
        // the fallback naming text for label-less usage
        expect(
            screen.getByRole('combobox', { name: 'Standalone picker' })
        ).toBeInTheDocument()
    })

    it('reaches Select All from the options with the keyboard', async () => {
        const user = userEvent.setup()
        render(
            <MultiSelectV2
                label="Keyboard select all"
                placeholder="Select"
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
                enableSelectAll
                onSelectAll={() => {}}
            />
        )

        await user.click(
            screen.getByRole('combobox', { name: /keyboard select all/i })
        )
        const selectAll = await screen.findByRole('checkbox', {
            name: /select all/i,
        })
        // Radix blocks Tab inside the popup, so the row must be part of the
        // menu's roving focus to be reachable at all. Drive focus with keys
        // only: a manual .focus() races Radix's own open-time autofocus. The
        // menu focuses its search box last, on a delay, so wait for that: a
        // key pressed before it would have its focus move overwritten.
        const firstOption = screen.getAllByRole('option')[0]
        await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus())
        await user.keyboard('{ArrowDown}')
        await waitFor(() => expect(firstOption).toHaveFocus())
        await user.keyboard('{ArrowUp}')
        await waitFor(() => expect(selectAll).toHaveFocus())
        expect(await axePopup()).toHaveNoViolations()
    })

    it('names the combobox from its label when the label is not rendered', async () => {
        const { container } = render(
            <MultiSelectV2
                label="Hidden label"
                placeholder="Select"
                variant={MultiSelectV2Variant.NO_CONTAINER}
                items={createItems()}
                selectedValues={[]}
                onChange={() => {}}
            />
        )

        const trigger = screen.getByRole('combobox', { name: 'Hidden label' })
        expect(trigger).not.toHaveAttribute('aria-labelledby')
        expect(await axe(container)).toHaveNoViolations()
    })

    it('keeps the mobile drawer contract on the trigger', async () => {
        const originalWidth = window.innerWidth
        Object.defineProperty(window, 'innerWidth', {
            configurable: true,
            value: 400,
        })
        window.dispatchEvent(new Event('resize'))
        try {
            const user = userEvent.setup()
            render(
                <MultiSelectV2
                    label="Mobile"
                    placeholder="Select"
                    items={createItems()}
                    selectedValues={[]}
                    onChange={() => {}}
                />
            )

            const trigger = screen.getByRole('combobox', { name: 'Mobile' })
            await user.click(trigger)
            await waitFor(() =>
                expect(trigger).toHaveAttribute('aria-expanded', 'true')
            )
            // The popup is a Drawer dialog, not a listbox the trigger owns.
            expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
            const controlsId = trigger.getAttribute('aria-controls')
            expect(controlsId).toBeTruthy()
            expect(
                document.getElementById(controlsId as string)
            ).toHaveAttribute('role', 'dialog')
        } finally {
            Object.defineProperty(window, 'innerWidth', {
                configurable: true,
                value: originalWidth,
            })
            window.dispatchEvent(new Event('resize'))
        }
    })
})
