import { useEffect, useRef } from 'react'
import { useShadowRoot } from '../context/ShadowAware'
import { acquireDocumentScrollLock } from './documentScrollLock'
import { getSharedWindowState } from './sharedWindowState'

let lockCount = 0
let removeLock: (() => void) | null = null

const CLASS_NAME = 'dropdown-interaction-locked'
const STYLE_ID = 'dropdown-interaction-lock-style'

type DropdownSelectors = {
    content?: string[]
    trigger?: string[]
    disablePointerEvents?: string[]
}

const DEFAULT_SELECTORS: DropdownSelectors = {
    content: [
        '[data-radix-popper-content-wrapper]',
        '[data-radix-dropdown-menu-content]',
        '[role="menu"]',
        '[role="listbox"]',
        '[data-dropdown="dropdown"]',
    ],
    trigger: [
        '[data-radix-dropdown-menu-trigger]',
        'button[aria-expanded]',
        'button[aria-haspopup]',
        '[data-element="single-select-button"]',
        '[data-element="multi-select-button"]',
    ],
    disablePointerEvents: ['[data-sidebar="sidebar"]', '[data-sidebar-item]'],
}

function isInsideDropdown(
    target: HTMLElement | null,
    contentSelectors: string[]
): boolean {
    if (!target) return false

    const selectorString = contentSelectors.join(', ')
    return Boolean(target.closest(selectorString))
}

function isTrigger(
    target: HTMLElement | null,
    triggerSelectors: string[]
): boolean {
    if (!target) return false

    return triggerSelectors.some((selector) => target.matches(selector))
}

function preventScroll(e: WheelEvent | TouchEvent, contentSelectors: string[]) {
    const target = e.target as HTMLElement | null

    if (isInsideDropdown(target, contentSelectors)) return

    e.preventDefault()
}

function preventKeyboardInteraction(
    e: KeyboardEvent,
    contentSelectors: string[],
    triggerSelectors: string[]
) {
    const target = e.target as HTMLElement | null

    if (isInsideDropdown(target, contentSelectors)) return

    if (target?.closest('input, textarea')) return

    if (isTrigger(target, triggerSelectors)) return

    e.preventDefault()
    e.stopPropagation()
}

type StyleRoot = Document | ShadowRoot

/** Open dropdowns per root, and the stylesheet they share. */
const rootLocks = new Map<
    StyleRoot,
    { count: number; style: HTMLStyleElement | null }
>()

function injectStyle(
    selectors: DropdownSelectors,
    root: StyleRoot
): HTMLStyleElement | null {
    const disableSelectors =
        selectors.disablePointerEvents ||
        DEFAULT_SELECTORS.disablePointerEvents ||
        []

    if (disableSelectors.length === 0) return null

    // A stylesheet inside a ShadowRoot cannot match `body`, so the lock class
    // cannot scope it there. What ends it is `releaseRoot` removing it.
    const isDocument = root === document
    const disableSelectorString = disableSelectors
        .map((sel) => (isDocument ? `body.${CLASS_NAME} ${sel}` : sel))
        .join(',\n      ')

    const style = document.createElement('style')
    style.id = STYLE_ID
    // i18n-ignore: a stylesheet, not copy.
    style.textContent = `
      /* Disable pointer events only on specific elements when dropdown is open */
      ${disableSelectorString} {
        pointer-events: none !important;
      }
    `

    const container = isDocument ? document.head : root
    container.appendChild(style)

    return style
}

function acquireRoot(selectors: DropdownSelectors, root: StyleRoot) {
    const lock = rootLocks.get(root)

    if (lock) {
        lock.count++
        return
    }

    rootLocks.set(root, { count: 1, style: injectStyle(selectors, root) })
}

function releaseRoot(root: StyleRoot) {
    const lock = rootLocks.get(root)
    if (!lock) return

    lock.count--

    if (lock.count === 0) {
        lock.style?.remove()
        rootLocks.delete(root)
    }
}

/**
 * Marks `<body>` while any copy of Blend has a dropdown open. Each copy's
 * stylesheet is scoped by this class, so one copy must not remove it while
 * another still relies on it.
 */
function acquireLockClass(): () => void {
    const state = getSharedWindowState('dropdown-interaction-lock/v1', () => ({
        count: 0,
    }))

    state.count++
    document.body.classList.add(CLASS_NAME)

    return () => {
        state.count--
        if (state.count === 0) document.body.classList.remove(CLASS_NAME)
    }
}

function applyLock(selectors: DropdownSelectors): () => void {
    const contentSelectors =
        selectors.content || DEFAULT_SELECTORS.content || []
    const triggerSelectors =
        selectors.trigger || DEFAULT_SELECTORS.trigger || []

    const releaseLockClass = acquireLockClass()
    const releaseScrollLock = acquireDocumentScrollLock()

    const handleWheel = (e: WheelEvent) => preventScroll(e, contentSelectors)
    const handleTouchMove = (e: TouchEvent) =>
        preventScroll(e, contentSelectors)
    const handleKeyDown = (e: KeyboardEvent) =>
        preventKeyboardInteraction(e, contentSelectors, triggerSelectors)

    document.addEventListener('wheel', handleWheel, { passive: false })
    document.addEventListener('touchmove', handleTouchMove, { passive: false })
    document.addEventListener('keydown', handleKeyDown, { passive: false })

    return () => {
        releaseLockClass()
        releaseScrollLock()

        document.removeEventListener('wheel', handleWheel)
        document.removeEventListener('touchmove', handleTouchMove)
        document.removeEventListener('keydown', handleKeyDown)
    }
}

export default function useDropdownInteractionLock(
    isOpen?: boolean,
    selectors?: DropdownSelectors
) {
    const selectorsRef = useRef(selectors)
    const { shadowRoot } = useShadowRoot()

    useEffect(() => {
        selectorsRef.current = selectors
    }, [selectors])

    useEffect(() => {
        if (!isOpen) return

        const root = shadowRoot ?? document
        const activeSelectors = selectorsRef.current || {}

        acquireRoot(activeSelectors, root)
        lockCount++
        if (lockCount === 1) removeLock = applyLock(activeSelectors)

        return () => {
            releaseRoot(root)
            lockCount--
            if (lockCount === 0) {
                removeLock?.()
                removeLock = null
            }
        }
    }, [isOpen, shadowRoot])
}
