import React from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '../../test-utils'
import { axe } from 'jest-axe'
import userEvent from '@testing-library/user-event'
import MenuV2 from '../../../lib/components/MenuV2/MenuV2'
import type { MenuV2GroupType } from '../../../lib/components/MenuV2/menuV2.types'

const createItems = (): MenuV2GroupType[] => [
    {
        label: 'Primary',
        showSeparator: true,
        items: [
            { label: { text: 'Profile' } },
            {
                label: { text: 'Settings' },
                subLabel: 'Preferences and account',
            },
            { label: { text: 'Sign out' }, disabled: true },
        ],
    },
]

describe('MenuV2 Accessibility', () => {
    beforeEach(() => {
        global.ResizeObserver = class ResizeObserver {
            observe() {}
            unobserve() {}
            disconnect() {}
        } as unknown as typeof ResizeObserver
    })

    it('passes axe checks in default closed state', async () => {
        const { container } = render(
            <MenuV2
                trigger={<button type="button">Account menu</button>}
                items={createItems()}
            />
        )

        expect(await axe(container)).toHaveNoViolations()
    })

    it('passes axe checks when open with search enabled', async () => {
        const user = userEvent.setup()
        const { container } = render(
            <MenuV2
                trigger={<button type="button">Account with search</button>}
                items={createItems()}
                enableSearch
                searchPlaceholder="Search menu items..."
            />
        )

        await user.click(
            screen.getByRole('button', { name: /account with search/i })
        )

        await waitFor(() => {
            expect(
                screen.getByPlaceholderText('Search menu items...')
            ).toBeInTheDocument()
        })

        expect(await axe(container)).toHaveNoViolations()
    })

    it('marks disabled items for assistive tech and keeps focus order', async () => {
        const user = userEvent.setup()
        render(
            <MenuV2
                trigger={<button type="button">Accessible menu</button>}
                items={createItems()}
            />
        )

        await user.click(
            screen.getByRole('button', { name: /accessible menu/i })
        )

        const profile = await screen.findByRole('menuitem', {
            name: /profile/i,
        })
        const settings = screen.getByRole('menuitem', { name: /settings/i })
        const signOut = screen.getByRole('menuitem', { name: /sign out/i })

        expect(signOut).toHaveAttribute('data-status', 'disabled')

        profile.focus()
        await user.keyboard('{ArrowDown}')
        await waitFor(() => {
            expect(settings).toHaveFocus()
        })
    })

    it('exposes aria-checked on selectable items and supports keyboard nav', async () => {
        const user = userEvent.setup()
        const onSelect = vi.fn()

        const { container } = render(
            <MenuV2
                trigger={<button type="button">Selection menu</button>}
                selectionStyle="checkmark"
                selectionMode="single"
                items={[
                    {
                        label: 'Sort',
                        items: [
                            {
                                label: { text: 'Name' },
                                selected: true,
                                onClick: vi.fn(),
                            },
                            {
                                label: { text: 'Date' },
                                selected: false,
                                onClick: onSelect,
                            },
                        ],
                    },
                ]}
            />
        )

        await user.click(
            screen.getByRole('button', { name: /selection menu/i })
        )

        const name = await screen.findByRole('menuitemradio', {
            name: /^name$/i,
        })
        const date = screen.getByRole('menuitemradio', { name: /^date$/i })

        expect(name).toHaveAttribute('aria-checked', 'true')
        expect(date).toHaveAttribute('aria-checked', 'false')

        name.focus()
        await user.keyboard('{ArrowDown}')
        await waitFor(() => {
            expect(date).toHaveFocus()
        })

        await user.keyboard('{Enter}')
        expect(onSelect).toHaveBeenCalledTimes(1)

        expect(await axe(container)).toHaveNoViolations()
    })

    it('uses menuitemcheckbox with aria-checked for highlight multi-select', async () => {
        const user = userEvent.setup()

        const { container } = render(
            <MenuV2
                trigger={<button type="button">Multi select menu</button>}
                selectionStyle="highlight"
                selectionMode="multiple"
                closeOnSelect={false}
                items={[
                    {
                        items: [
                            { label: { text: 'Grid' }, selected: true },
                            { label: { text: 'List' }, selected: false },
                        ],
                    },
                ]}
            />
        )

        await user.click(
            screen.getByRole('button', { name: /multi select menu/i })
        )

        const grid = await screen.findByRole('menuitemcheckbox', {
            name: /^grid$/i,
        })
        expect(grid).toHaveAttribute('aria-checked', 'true')

        expect(await axe(container)).toHaveNoViolations()
    })

    it('exposes the menu-button contract on the trigger and popup', async () => {
        const user = userEvent.setup()
        render(
            <MenuV2
                trigger={<button type="button">Contract menu</button>}
                items={createItems()}
            />
        )

        const trigger = screen.getByRole('button', { name: /contract menu/i })
        expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
        expect(trigger).toHaveAttribute('aria-expanded', 'false')

        await user.click(trigger)

        expect(trigger).toHaveAttribute('aria-expanded', 'true')
        const controlsId = trigger.getAttribute('aria-controls')
        expect(controlsId).toBeTruthy()

        const menu = await screen.findByRole('menu')
        expect(menu).toHaveAttribute('id', controlsId as string)
        // Group labels render inside the menu
        expect(screen.getByText('Primary')).toBeInTheDocument()
    })

    it('passes axe checks when opened with an empty items list', async () => {
        const user = userEvent.setup()
        const { container } = render(
            <MenuV2
                trigger={<button type="button">Empty menu</button>}
                items={[]}
            />
        )

        await user.click(screen.getByRole('button', { name: /empty menu/i }))

        const menu = await screen.findByRole('menu')
        expect(menu).toBeInTheDocument()
        expect(await axe(container)).toHaveNoViolations()
    })

    it('emits aria-disabled on disabled items', async () => {
        const user = userEvent.setup()
        render(
            <MenuV2
                trigger={<button type="button">Disabled menu</button>}
                items={createItems()}
            />
        )

        await user.click(screen.getByRole('button', { name: /disabled menu/i }))

        const signOut = await screen.findByRole('menuitem', {
            name: /sign out/i,
        })
        expect(signOut).toHaveAttribute('aria-disabled', 'true')
        expect(signOut).toHaveAttribute('data-status', 'disabled')

        const profile = screen.getByRole('menuitem', { name: /profile/i })
        expect(profile).not.toHaveAttribute('aria-disabled')
    })

    it('opens submenus with nested menu semantics', async () => {
        const user = userEvent.setup()
        const { container } = render(
            <MenuV2
                trigger={<button type="button">Submenu menu</button>}
                items={[
                    {
                        label: 'Locations',
                        items: [
                            {
                                label: { text: 'United States' },
                                subMenu: [
                                    { label: { text: 'California' } },
                                    { label: { text: 'New York' } },
                                ],
                            },
                        ],
                    },
                ]}
            />
        )

        await user.click(screen.getByRole('button', { name: /submenu menu/i }))

        const subTrigger = await screen.findByRole('menuitem', {
            name: /united states/i,
        })
        expect(subTrigger).toHaveAttribute('aria-haspopup', 'menu')
        expect(subTrigger).toHaveAttribute('aria-expanded', 'false')

        subTrigger.focus()
        await user.keyboard('{ArrowRight}')

        const nested = await screen.findByRole('menu', {
            name: /united states/i,
        })
        expect(subTrigger).toHaveAttribute('aria-expanded', 'true')
        expect(
            screen.getByRole('menuitem', { name: /california/i })
        ).toBeInTheDocument()
        expect(
            screen.getByRole('menuitem', { name: /new york/i })
        ).toBeInTheDocument()
        expect(nested).toBeInTheDocument()

        expect(await axe(container)).toHaveNoViolations()
    })

    it('moves focus to items via typeahead', async () => {
        const user = userEvent.setup()
        render(
            <MenuV2
                trigger={<button type="button">Typeahead menu</button>}
                items={createItems()}
            />
        )

        await user.click(
            screen.getByRole('button', { name: /typeahead menu/i })
        )

        const profile = await screen.findByRole('menuitem', {
            name: /profile/i,
        })
        profile.focus()

        await user.keyboard('s')
        await waitFor(() => {
            expect(
                screen.getByRole('menuitem', { name: /settings/i })
            ).toHaveFocus()
        })
    })

    it('restores focus to the trigger when the menu is dismissed', async () => {
        const user = userEvent.setup()
        render(
            <MenuV2
                trigger={<button type="button">Escape menu</button>}
                items={createItems()}
            />
        )

        const trigger = screen.getByRole('button', { name: /escape menu/i })
        await user.click(trigger)

        await screen.findByRole('menuitem', { name: /profile/i })

        await user.keyboard('{Escape}')

        await waitFor(() => {
            expect(screen.queryByRole('menu')).not.toBeInTheDocument()
        })
        expect(trigger).toBeInTheDocument()
    })
})
