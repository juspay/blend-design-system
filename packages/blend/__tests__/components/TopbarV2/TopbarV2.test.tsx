import React from 'react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { render, screen } from '../../test-utils'
import { TopbarV2, getTopbarV2Tokens } from '../../../lib/components/TopbarV2'
import { Theme } from '../../../lib/context/theme.enum'
import FOUNDATION_THEME from '../../../lib/tokens/theme.token'

const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: width,
    })
}

const merchantInfo = {
    items: [
        { label: 'Acme', value: 'acme' },
        { label: 'Globex', value: 'globex' },
    ],
    selected: 'globex',
    onSelect: vi.fn(),
}

describe('TopbarV2', () => {
    afterEach(() => setViewportWidth(1024))

    describe('desktop', () => {
        it('renders children, and prefers the topbar slot over them', () => {
            const { rerender } = render(<TopbarV2>Children</TopbarV2>)
            expect(screen.getByText('Children')).toBeInTheDocument()

            rerender(<TopbarV2 topbar="Slot">Children</TopbarV2>)
            expect(screen.getByText('Slot')).toBeInTheDocument()
            expect(screen.queryByText('Children')).not.toBeInTheDocument()
        })

        it('shows the sidebar slot only while the sidebar is collapsed', () => {
            const { rerender } = render(
                <TopbarV2 isExpanded={false} sidebarTopSlot="Logo" />
            )
            expect(screen.getByText('Logo')).toBeInTheDocument()

            rerender(<TopbarV2 isExpanded sidebarTopSlot="Logo" />)
            expect(screen.queryByText('Logo')).not.toBeInTheDocument()
        })

        it('does not render the mobile actions', () => {
            render(<TopbarV2 showBackButton rightActions="Actions" />)
            expect(screen.queryByRole('button')).not.toBeInTheDocument()
            expect(screen.queryByText('Actions')).not.toBeInTheDocument()
        })
    })

    describe('visibility', () => {
        it('honours defaultIsVisible when uncontrolled', () => {
            render(<TopbarV2 defaultIsVisible={false}>Hidden</TopbarV2>)
            expect(screen.queryByText('Hidden')).not.toBeInTheDocument()
        })

        it('lets isVisible win over defaultIsVisible', () => {
            render(
                <TopbarV2 isVisible defaultIsVisible={false}>
                    Shown
                </TopbarV2>
            )
            expect(screen.getByText('Shown')).toBeInTheDocument()
        })
    })

    describe('mobile', () => {
        it('calls onBackClick from the back button', async () => {
            setViewportWidth(375)
            const onBackClick = vi.fn()
            const { user } = render(
                <TopbarV2 showBackButton onBackClick={onBackClick} />
            )
            await user.click(screen.getByRole('button', { name: 'Go back' }))
            expect(onBackClick).toHaveBeenCalledTimes(1)
        })

        it('prefers leftAction over the back button', () => {
            setViewportWidth(375)
            render(
                <TopbarV2
                    showBackButton
                    leftAction="Custom"
                    rightActions="Actions"
                />
            )
            expect(screen.getByText('Custom')).toBeInTheDocument()
            expect(screen.getByText('Actions')).toBeInTheDocument()
            expect(screen.queryByRole('button')).not.toBeInTheDocument()
        })

        it('names the merchant switcher after the selected merchant', () => {
            setViewportWidth(375)
            render(<TopbarV2 merchantInfo={merchantInfo} />)
            expect(
                screen.getByRole('button', { name: /Globex/ })
            ).toBeInTheDocument()
        })
    })

    it.each([375, 1024])('forwards its ref at %ipx', (width) => {
        setViewportWidth(width)
        const ref = React.createRef<HTMLDivElement>()
        render(<TopbarV2 ref={ref}>Content</TopbarV2>)
        expect(ref.current).toBeInstanceOf(HTMLDivElement)
    })

    it.each([Theme.LIGHT, Theme.DARK])('applies the %s tokens', (theme) => {
        const { container } = render(<TopbarV2>Content</TopbarV2>, {
            providerProps: { theme },
        })
        const tokens = getTopbarV2Tokens(FOUNDATION_THEME, theme).lg
        expect(container.querySelector('[data-topbar]')).toHaveStyle({
            minHeight: tokens.height as string,
            backgroundColor: tokens.backgroundColor as string,
        })
    })
})
