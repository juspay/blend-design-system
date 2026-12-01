import { useRef, useState } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen, userEvent } from '../test-utils'
import { useFocusTrap } from '../../lib/hooks/useFocusTrap'

interface TrapHarnessProps {
    enabled: boolean
    hasFocusables?: boolean
}

/**
 * Renders focusable elements before, inside and after the trapped region so
 * tests can prove focus never escapes the container.
 */
const TrapHarness = ({ enabled, hasFocusables = true }: TrapHarnessProps) => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    useFocusTrap({ enabled, container })

    return (
        <main>
            <button type="button">Before</button>
            <div ref={setContainer} tabIndex={-1} data-testid="trap">
                {hasFocusables && (
                    <>
                        <button type="button">First</button>
                        <button type="button">Second</button>
                        <button type="button">Third</button>
                    </>
                )}
            </div>
            <button type="button">After</button>
        </main>
    )
}

const InitialFocusHarness = () => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    const initialFocusRef = useRef<HTMLButtonElement | null>(null)
    useFocusTrap({ enabled: true, container, initialFocusRef })

    return (
        <main>
            <button type="button">Before</button>
            <div ref={setContainer} tabIndex={-1}>
                <button type="button">First</button>
                <button type="button" ref={initialFocusRef}>
                    Second
                </button>
                <button type="button">Third</button>
            </div>
            <button type="button">After</button>
        </main>
    )
}

const ControlledTrapHarness = () => {
    const [enabled, setEnabled] = useState(false)
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    useFocusTrap({ enabled, container })

    return (
        <main>
            <button type="button" onClick={() => setEnabled((v) => !v)}>
                Toggle
            </button>
            <button type="button">Before</button>
            <div ref={setContainer} tabIndex={-1}>
                <button type="button">First</button>
                <button type="button">Second</button>
            </div>
            <button type="button">After</button>
        </main>
    )
}

describe('useFocusTrap', () => {
    it('moves focus to the first focusable element on activation', () => {
        render(<TrapHarness enabled={true} />)

        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
    })

    it('honors initialFocusRef when provided', () => {
        render(<InitialFocusHarness />)

        expect(screen.getByRole('button', { name: 'Second' })).toHaveFocus()
    })

    it('focuses the container when the region has no focusable elements', () => {
        render(<TrapHarness enabled={true} hasFocusables={false} />)

        expect(screen.getByTestId('trap')).toHaveFocus()
    })

    it('wraps Tab from the last element back to the first', async () => {
        const user = userEvent.setup()
        render(<TrapHarness enabled={true} />)

        await user.tab() // First -> Second
        await user.tab() // Second -> Third
        expect(screen.getByRole('button', { name: 'Third' })).toHaveFocus()

        await user.tab() // Third -> wraps to First
        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
    })

    it('wraps Shift+Tab from the first element back to the last', async () => {
        const user = userEvent.setup()
        render(<TrapHarness enabled={true} />)

        await user.tab({ shift: true })
        expect(screen.getByRole('button', { name: 'Third' })).toHaveFocus()
    })

    it('never lets Tab move focus outside the container', async () => {
        const user = userEvent.setup()
        render(<TrapHarness enabled={true} />)

        const trap = screen.getByTestId('trap')
        // Two full cycles across every focusable inside the region
        for (let i = 0; i < 8; i++) {
            await user.tab()
            expect(trap).toContainElement(document.activeElement)
        }
    })

    it('returns focus to the element focused before activation', async () => {
        const user = userEvent.setup()
        render(<ControlledTrapHarness />)

        const toggle = screen.getByRole('button', { name: 'Toggle' })
        await user.click(toggle)
        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()

        await user.click(toggle)
        expect(toggle).toHaveFocus()
    })

    it('recovers focus when it falls out of the dialog', () => {
        render(<TrapHarness enabled={true} />)

        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()

        // jsdom does not emit focusin when focus falls to <body>, so
        // simulate the browser event directly
        ;(document.activeElement as HTMLElement).blur()
        document.body.dispatchEvent(
            new FocusEvent('focusin', { bubbles: true })
        )

        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
    })
})
