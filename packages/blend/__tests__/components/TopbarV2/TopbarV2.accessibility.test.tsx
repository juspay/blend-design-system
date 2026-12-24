import { afterEach, describe, it, expect, vi } from 'vitest'
import { axe } from 'jest-axe'
import { render, screen } from '../../test-utils'
import { TopbarV2 } from '../../../lib/components/TopbarV2'

const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: width,
    })
}

const items = [{ label: 'Acme', value: 'acme' }]

describe('TopbarV2 Accessibility', () => {
    afterEach(() => setViewportWidth(1024))

    it('has no axe violations on desktop', async () => {
        const { container } = render(<TopbarV2>Page title</TopbarV2>)
        expect(await axe(container)).toHaveNoViolations()
    })

    it('has no axe violations on mobile with the switchers', async () => {
        setViewportWidth(375)
        const { container } = render(
            <TopbarV2
                merchantInfo={{ items, selected: 'acme', onSelect: vi.fn() }}
                secondarySidebar={{
                    items: [{ ...items[0], icon: <span>A</span> }],
                    selected: 'acme',
                    onSelect: vi.fn(),
                }}
            />
        )
        expect(await axe(container)).toHaveNoViolations()
    })

    it('activates the back button from the keyboard', async () => {
        setViewportWidth(375)
        const onBackClick = vi.fn()
        const { user } = render(
            <TopbarV2 showBackButton onBackClick={onBackClick} />
        )
        await user.tab()
        expect(screen.getByRole('button', { name: 'Go back' })).toHaveFocus()
        await user.keyboard('{Enter}')
        expect(onBackClick).toHaveBeenCalledTimes(1)
    })
})
