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

/**
 * Mirrors what useModal does: the opener is captured before the trapped
 * region mounts and passed as the restore target, so an `autoFocus`
 * inside the region cannot hijack it.
 */
const AutoFocusHarness = () => {
    const [enabled, setEnabled] = useState(false)
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    const openerRef = useRef<HTMLButtonElement | null>(null)
    const returnFocusRef = useRef<HTMLElement | null>(null)

    useFocusTrap({
        enabled,
        container,
        returnFocusTo: returnFocusRef.current,
    })

    return (
        <main>
            <button
                type="button"
                ref={openerRef}
                onClick={() => {
                    returnFocusRef.current = openerRef.current
                    setEnabled(true)
                }}
            >
                Open
            </button>
            {enabled && (
                <div ref={setContainer} tabIndex={-1}>
                    <button type="button">First</button>
                    <input type="text" autoFocus />
                    <button type="button" onClick={() => setEnabled(false)}>
                        Done
                    </button>
                </div>
            )}
            <button type="button">After</button>
        </main>
    )
}

/**
 * Roving-tabindex widgets render inactive items with tabindex="-1" —
 * focusable, but not part of the tab order.
 */
const GhostTabindexHarness = () => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    useFocusTrap({ enabled: true, container })

    return (
        <main>
            <button type="button">Before</button>
            <div ref={setContainer} tabIndex={-1}>
                <button type="button">Only</button>
                <button type="button" tabIndex={-1}>
                    Ghost
                </button>
            </div>
            <button type="button">After</button>
        </main>
    )
}

/**
 * An editor-style consumer that claims Tab for itself (Tab-to-indent) —
 * the trap must respect a prevented default and not wrap focus away.
 */
const TabConsumingHarness = () => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    const [indents, setIndents] = useState(0)
    useFocusTrap({ enabled: true, container })

    return (
        <main>
            <button type="button">Before</button>
            <div ref={setContainer} tabIndex={-1}>
                <button type="button">First</button>
                <textarea
                    aria-label="Editor"
                    onKeyDown={(event) => {
                        if (event.key !== 'Tab') return
                        event.preventDefault()
                        setIndents((count) => count + 1)
                    }}
                />
                <p>{indents}</p>
            </div>
            <button type="button">After</button>
        </main>
    )
}

/**
 * Two stacked traps plus background UI and a floating layer, mirroring a
 * modal opening a modal: the base dialog (role=dialog) and a nav menu
 * come BEFORE the top container in document order and must be treated
 * as background; only the popper portal rendered after it is exempt.
 */
const StackedTrapHarness = () => {
    const [outer, setOuter] = useState<HTMLDivElement | null>(null)
    const [inner, setInner] = useState<HTMLDivElement | null>(null)
    useFocusTrap({ enabled: true, container: outer })
    useFocusTrap({ enabled: true, container: inner })

    return (
        <main>
            <nav role="menu">
                <button type="button">Background menu item</button>
            </nav>
            <div ref={setOuter} role="dialog" tabIndex={-1}>
                <button type="button">Outer first</button>
            </div>
            <div ref={setInner} role="dialog" tabIndex={-1}>
                <button type="button">Inner first</button>
            </div>
            <div data-radix-popper-content-wrapper>
                <button type="button">Popper item</button>
            </div>
        </main>
    )
}

/**
 * A consumer that rebuilds the initialFocusRef object on every render
 * (inline object, `createRef()` in render, memo-less wrapper) — the trap
 * must not be recreated, or focus is ripped out of the input on every
 * keystroke.
 */
const InlineRefHarness = () => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    const [enabled, setEnabled] = useState(false)
    const [value, setValue] = useState('')
    const targetRef = useRef<HTMLButtonElement | null>(null)
    // Built inline so the identity changes on every render
    const initialFocusRef = { current: targetRef.current }

    useFocusTrap({ enabled, container, initialFocusRef })

    return (
        <main>
            <button type="button" onClick={() => setEnabled(true)}>
                Open
            </button>
            <div ref={setContainer} tabIndex={-1}>
                <button type="button" ref={targetRef}>
                    Target
                </button>
                <input
                    aria-label="Editor"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                />
            </div>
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

    it('pulls focus back when it moves to a background element', () => {
        render(<TrapHarness enabled={true} />)

        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()

        // Programmatic focus on background content fires focusin on the
        // element itself — the trap must pull focus back into the dialog
        screen.getByRole('button', { name: 'Before' }).focus()

        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
    })

    it('recovers focus on Tab after focus falls out of the dialog', async () => {
        const user = userEvent.setup()
        render(<TrapHarness enabled={true} />)

        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()

        // Blurring leaves focus on <body>, where browsers fire no
        // focusin — the next Tab must pull focus back into the dialog
        ;(document.activeElement as HTMLElement).blur()

        await user.tab()
        expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()

        // ...and Shift+Tab recovers to the last tabbable
        ;(document.activeElement as HTMLElement).blur()

        await user.tab({ shift: true })
        expect(screen.getByRole('button', { name: 'Third' })).toHaveFocus()
    })

    it('preserves autoFocus inside the dialog and returns focus to the opener', async () => {
        const user = userEvent.setup()
        render(<AutoFocusHarness />)

        await user.click(screen.getByRole('button', { name: 'Open' }))

        // React applied autoFocus during commit; the trap must not
        // clobber it with the first focusable element
        expect(screen.getByRole('textbox')).toHaveFocus()

        await user.click(screen.getByRole('button', { name: 'Done' }))

        // Focus returns to the captured opener, not the autoFocus input
        expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus()
    })

    it('treats elements with tabindex -1 as non-tabbable wrap boundaries', async () => {
        const user = userEvent.setup()
        render(<GhostTabindexHarness />)

        expect(screen.getByRole('button', { name: 'Only' })).toHaveFocus()

        // Tab from the real last tabbable must wrap, not escape through
        // the programmatically-focusable ghost button
        await user.tab()
        expect(screen.getByRole('button', { name: 'Only' })).toHaveFocus()
        expect(screen.getByRole('button', { name: 'After' })).not.toHaveFocus()
    })

    it('leaves Tab alone when the focused element consumes it', async () => {
        const user = userEvent.setup()
        render(<TabConsumingHarness />)

        await user.tab() // First -> Editor
        expect(screen.getByLabelText('Editor')).toHaveFocus()

        // The editor preventDefaults Tab to insert an indent: the trap
        // must not race it to wrap focus to the first tabbable
        await user.tab()
        expect(screen.getByLabelText('Editor')).toHaveFocus()
        expect(screen.getByRole('button', { name: 'First' })).not.toHaveFocus()
        expect(screen.getByText('1')).toBeInTheDocument()
    })

    it('recovers focus from background UI marked with overlay roles', () => {
        render(<StackedTrapHarness />)

        expect(
            screen.getByRole('button', { name: 'Inner first' })
        ).toHaveFocus()

        // A background nav menu carries role=menu, but it precedes the
        // dialog in document order — focus there is a leak, not a
        // floating layer opened on top
        screen.getByRole('button', { name: 'Background menu item' }).focus()

        expect(
            screen.getByRole('button', { name: 'Inner first' })
        ).toHaveFocus()
    })

    it('recovers focus that moves to the obscured base dialog of a stack', () => {
        render(<StackedTrapHarness />)

        expect(
            screen.getByRole('button', { name: 'Inner first' })
        ).toHaveFocus()

        // The base dialog also carries role=dialog, but it sits behind
        // the top dialog — focus there must be pulled back
        screen.getByRole('button', { name: 'Outer first' }).focus()

        expect(
            screen.getByRole('button', { name: 'Inner first' })
        ).toHaveFocus()
    })

    it('leaves focus alone in floating layers opened after the dialog', () => {
        render(<StackedTrapHarness />)

        // A popper portal appended after the dialog owns its focus
        // while open
        screen.getByRole('button', { name: 'Popper item' }).focus()

        expect(
            screen.getByRole('button', { name: 'Popper item' })
        ).toHaveFocus()
    })

    it('does not recreate the trap when initialFocusRef changes identity each render', async () => {
        const user = userEvent.setup()
        render(<InlineRefHarness />)

        await user.click(screen.getByRole('button', { name: 'Open' }))
        expect(screen.getByRole('button', { name: 'Target' })).toHaveFocus()

        // Every keystroke re-renders and rebuilds the ref object; the
        // trap must stay put, keeping focus in the input and the
        // controlled value updating
        const editor = screen.getByLabelText('Editor')
        await user.click(editor)
        await user.type(editor, 'ab')

        expect(editor).toHaveFocus()
        expect(screen.getByRole('button', { name: 'Target' })).not.toHaveFocus()
        expect(editor).toHaveValue('ab')
    })
})
