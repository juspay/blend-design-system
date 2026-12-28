import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, screen } from '../test-utils'
import { ThemeProvider } from '../../lib/context'
import useDropdownInteractionLock from '../../lib/hooks/useDropdownInteractionLock'
import useScrollLock from '../../lib/hooks/useScrollLock'
import ChartV2Fullscreen from '../../lib/components/ChartsV2/ChartV2Fullscreen'
import { SingleSelectV2 } from '../../lib/components/SingleSelectV2'

const STYLE_SELECTOR = '#dropdown-interaction-lock-style'
const LOCK_CLASS = 'dropdown-interaction-locked'

const items = [
    {
        items: [
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
        ],
    },
]

const setScrollY = (value: number) =>
    Object.defineProperty(window, 'scrollY', { configurable: true, value })

const isPageLocked = () => document.body.style.position === 'fixed'

/** Browsers report `scrollY === 0` once <body> is pinned; jsdom has no layout. */
const emulateDocumentCollapse = (scrollY: number) =>
    Object.defineProperty(window, 'scrollY', {
        configurable: true,
        get: () => (isPageLocked() ? 0 : scrollY),
    })

const createShadowMount = () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const shadowRoot = host.attachShadow({ mode: 'open' })
    const target = document.createElement('div')
    shadowRoot.appendChild(target)
    return { host, shadowRoot, target }
}

describe('scroll lock hooks', () => {
    beforeEach(() => {
        vi.mocked(window.scrollTo).mockClear()
    })

    afterEach(() => {
        document.body.removeAttribute('style')
        document.documentElement.removeAttribute('style')
        setScrollY(0)
    })

    describe('overlapping locks', () => {
        it.each([
            ['the scroll lock first', 'scroll'],
            ['the dropdown lock first', 'dropdown'],
        ])('keeps the page locked when releasing %s', (_name, first) => {
            emulateDocumentCollapse(700)
            const { rerender } = renderHook(
                ({ scroll, dropdown }) => {
                    useScrollLock(scroll)
                    useDropdownInteractionLock(dropdown)
                },
                { initialProps: { scroll: true, dropdown: true } }
            )
            expect(document.body.style.top).toBe('-700px')

            rerender({
                scroll: first !== 'scroll',
                dropdown: first !== 'dropdown',
            })
            expect(isPageLocked()).toBe(true)
            expect(window.scrollTo).not.toHaveBeenCalled()

            rerender({ scroll: false, dropdown: false })
            expect(isPageLocked()).toBe(false)
            expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 700)
        })

        it('keeps the page locked while another useScrollLock is active', () => {
            const outer = renderHook(() => useScrollLock(true))
            const inner = renderHook(() => useScrollLock(true))

            inner.unmount()
            expect(isPageLocked()).toBe(true)

            outer.unmount()
            expect(isPageLocked()).toBe(false)
        })
    })

    it('keeps the two keyboard policies separate', () => {
        const scroll = renderHook(() => useScrollLock(true))
        // fireEvent returns false when the event was cancelled.
        expect(fireEvent.keyDown(document.body, { key: 'Tab' })).toBe(true)
        expect(fireEvent.keyDown(document.body, { key: 'PageDown' })).toBe(
            false
        )
        scroll.unmount()

        const dropdown = renderHook(() => useDropdownInteractionLock(true))
        expect(fireEvent.keyDown(document.body, { key: 'Tab' })).toBe(false)
        dropdown.unmount()

        expect(fireEvent.keyDown(document.body, { key: 'PageDown' })).toBe(true)
    })

    it('coordinates two copies of Blend', async () => {
        vi.resetModules()
        const { default: useSecondCopy } =
            await import('../../lib/hooks/useDropdownInteractionLock')
        expect(useSecondCopy).not.toBe(useDropdownInteractionLock)

        const first = renderHook(() => useDropdownInteractionLock(true))
        const second = renderHook(() => useSecondCopy(true))

        first.unmount()
        expect(isPageLocked()).toBe(true)
        // The second copy's stylesheet only applies under this class.
        expect(document.body).toHaveClass(LOCK_CLASS)
        second.unmount()

        expect(isPageLocked()).toBe(false)
        expect(document.body).not.toHaveClass(LOCK_CLASS)
        expect(fireEvent.keyDown(document.body, { key: 'a' })).toBe(true)
    })

    describe('injected stylesheet', () => {
        it('exists in the document only while a dropdown is open', () => {
            const first = renderHook(() => useDropdownInteractionLock(true))
            const second = renderHook(() => useDropdownInteractionLock(true))
            expect(document.querySelectorAll(STYLE_SELECTOR)).toHaveLength(1)

            first.unmount()
            expect(document.querySelectorAll(STYLE_SELECTOR)).toHaveLength(1)

            second.unmount()
            expect(document.querySelector(STYLE_SELECTOR)).toBeNull()
            expect(document.body).not.toHaveClass(LOCK_CLASS)
        })

        it('tracks the document and each ShadowRoot separately', () => {
            const shadow = createShadowMount()
            const inDocument = renderHook(() =>
                useDropdownInteractionLock(true)
            )
            const inShadow = renderHook(
                () => useDropdownInteractionLock(true),
                {
                    wrapper: ({ children }) => (
                        <ThemeProvider target={shadow.target}>
                            {children}
                        </ThemeProvider>
                    ),
                }
            )
            expect(
                shadow.shadowRoot.querySelector(STYLE_SELECTOR)
            ).not.toBeNull()

            inShadow.unmount()
            expect(shadow.shadowRoot.querySelector(STYLE_SELECTOR)).toBeNull()
            expect(document.querySelector(STYLE_SELECTOR)).not.toBeNull()

            inDocument.unmount()
            expect(document.querySelector(STYLE_SELECTOR)).toBeNull()
            shadow.host.remove()
        })
    })

    describe('in components', () => {
        const Select = () => {
            const [selected, setSelected] = useState('')
            return (
                <SingleSelectV2
                    label="Fruit"
                    placeholder="Pick a fruit"
                    items={items}
                    selected={selected}
                    onSelect={setSelected}
                />
            )
        }

        it('SingleSelectV2 keeps the page where it was', async () => {
            emulateDocumentCollapse(700)
            const { user } = render(<Select />)

            await user.click(screen.getByRole('combobox'))
            expect(document.body.style.top).toBe('-700px')

            await user.keyboard('{Escape}')
            expect(isPageLocked()).toBe(false)
            expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 700)
        })

        it('a select leaves no stylesheet behind in its ShadowRoot', async () => {
            const { host, shadowRoot, target } = createShadowMount()
            const { user, unmount } = render(
                <ThemeProvider target={target}>
                    <Select />
                </ThemeProvider>
            )

            await user.click(screen.getByRole('combobox'))
            expect(shadowRoot.querySelector(STYLE_SELECTOR)).not.toBeNull()

            // The popup portals into the ShadowRoot, where Escape cannot be
            // aimed from here, so close it the way a route change would.
            unmount()
            expect(shadowRoot.querySelector(STYLE_SELECTOR)).toBeNull()
            host.remove()
        })

        it('closing a select inside a fullscreen chart keeps the page locked', async () => {
            const { user } = render(
                <ChartV2Fullscreen>
                    {({ enterFullscreen, exitFullscreen }) => (
                        <>
                            <button onClick={() => void enterFullscreen()}>
                                enter
                            </button>
                            <button onClick={() => void exitFullscreen()}>
                                exit
                            </button>
                            <Select />
                        </>
                    )}
                </ChartV2Fullscreen>
            )

            await user.click(screen.getByText('enter'))
            expect(isPageLocked()).toBe(true)

            await user.click(screen.getByRole('combobox'))
            expect(document.body).toHaveClass(LOCK_CLASS)
            await user.keyboard('{Escape}')
            expect(document.body).not.toHaveClass(LOCK_CLASS)
            expect(isPageLocked()).toBe(true)

            await act(async () => {
                screen.getByText('exit').click()
            })
            expect(isPageLocked()).toBe(false)
        })
    })
})
