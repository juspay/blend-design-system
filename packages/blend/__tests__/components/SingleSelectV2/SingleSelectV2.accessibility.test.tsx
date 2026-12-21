import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '../../test-utils'
import { axe } from 'jest-axe'
import userEvent from '@testing-library/user-event'
import SingleSelectV2 from '../../../lib/components/SingleSelectV2/SingleSelectV2'
import { SingleSelectV2Variant } from '../../../lib/components/SingleSelectV2/singleSelectV2.types'

const createItems = () => [
    {
        groupLabel: 'Primary',
        items: [
            { label: 'Option 1', value: 'option-1' },
            { label: 'Option 2', value: 'option-2', subLabel: 'With details' },
            { label: 'Option 3', value: 'option-3', disabled: true },
        ],
        showSeparator: true,
    },
]

const createLargeItems = (count = 500) => [
    {
        groupLabel: 'Large',
        items: Array.from({ length: count }, (_, idx) => ({
            label: `Item ${idx + 1}`,
            value: `item-${idx + 1}`,
        })),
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
    {
        groupLabel: 'More',
        items: [{ label: 'Option X', value: 'option-x' }],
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

describe('SingleSelectV2 Accessibility', () => {
    it('passes axe checks in default state', async () => {
        const { container } = render(
            <SingleSelectV2
                label="Select option"
                hintText="Choose one option from the list"
                placeholder="Select an option"
                items={createItems()}
                selected=""
                onSelect={() => {}}
            />
        )

        expect(await axe(container)).toHaveNoViolations()
    })

    it('passes axe checks in error state', async () => {
        const { container } = render(
            <SingleSelectV2
                label="Select option"
                placeholder="Select an option"
                items={createItems()}
                selected=""
                onSelect={() => {}}
                error={{ show: true, message: 'This field is required' }}
            />
        )

        const trigger = screen.getByRole('combobox')
        expect(trigger).toHaveAttribute('aria-invalid', 'true')
        expect(await axe(container)).toHaveNoViolations()
    })

    it('passes axe checks when opened with search enabled and virtual list', async () => {
        const user = userEvent.setup()
        render(
            <SingleSelectV2
                label="Large list"
                placeholder="Select from large list"
                items={createLargeItems(120)}
                selected=""
                onSelect={() => {}}
                search={{ show: true }}
            />
        )

        await user.click(screen.getByRole('combobox', { name: /large list/i }))

        await waitFor(
            () => {
                expect(
                    screen.getByPlaceholderText('Search options...')
                ).toBeInTheDocument()
                expect(screen.getAllByRole('option').length).toBeGreaterThan(0)
            },
            { timeout: 3000 }
        )

        expect(await axePopup()).toHaveNoViolations()
    }, 15000)

    it('supports aria-label and aria-describedby wiring', async () => {
        const { container } = render(
            <React.Fragment>
                <div id="custom-description">Custom description</div>
                <SingleSelectV2
                    placeholder="Custom aria"
                    items={createItems()}
                    selected=""
                    onSelect={() => {}}
                    aria-label="Custom Select Label"
                    aria-describedby="custom-description"
                />
            </React.Fragment>
        )

        const trigger = screen.getByRole('combobox', {
            name: 'Custom Select Label',
        })
        expect(trigger).toHaveAttribute('aria-describedby')
        expect(trigger.getAttribute('aria-describedby')).toContain(
            'custom-description'
        )
        expect(await axe(container)).toHaveNoViolations()
    })

    it('meets WCAG standards when menuFooter is provided', async () => {
        const user = userEvent.setup()
        render(
            <SingleSelectV2
                placeholder="Select an option"
                items={createItems()}
                selected=""
                onSelect={() => {}}
                menuFooter={<button onClick={() => {}}>Create new</button>}
            />
        )
        await user.click(
            screen.getByRole('combobox', { name: /select an option/i })
        )
        expect(await axePopup()).toHaveNoViolations()
    })

    it('passes axe checks when opened with submenus (menu contract)', async () => {
        const user = userEvent.setup()
        render(
            <SingleSelectV2
                label="Nested list"
                placeholder="Select an option"
                items={createItemsWithSubMenus()}
                selected=""
                onSelect={() => {}}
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
        expect(screen.getByRole('menuitem', { name: /option x/i }))

        expect(await axePopup()).toHaveNoViolations()
    }, 10000)

    it('exposes the combobox/listbox contract on the trigger and popup', async () => {
        const user = userEvent.setup()
        render(
            <SingleSelectV2
                label="Contract check"
                placeholder="Select an option"
                items={createItems()}
                selected=""
                onSelect={() => {}}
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
            <SingleSelectV2
                label="Empty list"
                placeholder="Select an option"
                items={[]}
                selected=""
                onSelect={() => {}}
            />
        )

        await user.click(screen.getByRole('combobox', { name: /empty list/i }))

        const listbox = await screen.findByRole('listbox')
        expect(listbox).toBeInTheDocument()
        // The empty-state message lives outside the listbox, so the popup
        // itself stays axe-clean
        expect(await axePopup()).toHaveNoViolations()
    })

    it('names the combobox from the placeholder when no label is given', () => {
        render(
            <SingleSelectV2
                placeholder="Standalone picker"
                items={createItems()}
                selected=""
                onSelect={() => {}}
            />
        )

        // A combobox cannot be named from content, so the placeholder is
        // the fallback naming text for label-less usage
        expect(
            screen.getByRole('combobox', { name: 'Standalone picker' })
        ).toBeInTheDocument()
    })

    it('names the combobox from its label when the label is not rendered', async () => {
        const { container } = render(
            <SingleSelectV2
                label="Hidden label"
                placeholder="Select"
                variant={SingleSelectV2Variant.NO_CONTAINER}
                items={createItems()}
                selected=""
                onSelect={() => {}}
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
                <SingleSelectV2
                    label="Mobile"
                    placeholder="Select"
                    items={createItems()}
                    selected=""
                    onSelect={() => {}}
                    usePanelOnMobile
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
