/**
 * Focus trap for modal dialogs.
 *
 * Implements the WAI-ARIA Authoring Practices Guide (APG) dialog pattern:
 * focus moves into the dialog on activation, Tab / Shift+Tab wrap within
 * the dialog while it is open, and focus returns to the previously focused
 * element on deactivation.
 */

import { getFocusableElements, safeFocus } from './focus-helpers'

export interface FocusTrapOptions {
    /**
     * Element to focus on activation. Falls back to the first focusable
     * element inside the container, then to the container itself (the
     * container should carry `tabIndex={-1}` so the fallback is focusable).
     */
    initialFocus?: HTMLElement | null
    /**
     * Element to return focus to on deactivation, taking precedence over
     * the element captured at activation. Modal owners pass the element
     * that was focused before the dialog opened, because React may have
     * moved focus into the dialog (via `autoFocus`) before the trap
     * activates, which would otherwise become the restore target.
     */
    returnFocusTo?: HTMLElement | null
    /**
     * Return focus to the element that was focused before activation.
     * @default true
     */
    returnFocusOnDeactivate?: boolean
}

export interface FocusTrap {
    activate: () => void
    deactivate: () => void
}

type FocusTrapController = { container: HTMLElement }

/**
 * Stack of active traps. Only the topmost trap intercepts keys and
 * recovers focus, so stacked dialogs (a modal opening a modal) never
 * fight over focus.
 */
const activeTraps: FocusTrapController[] = []

/**
 * Selector for floating layers that own their focus while open — Radix
 * popper portals, menus, listboxes, nested dialogs. These layers restore
 * focus into the dialog when they close, so the trap must leave focus
 * inside them alone. Paired with a document-order check (see
 * `isLaterOverlay`): role attributes alone also match background UI.
 */
const OVERLAY_SELECTOR = [
    '[data-radix-popper-content-wrapper]',
    '[data-blend-overlay]',
    '[role="menu"]',
    '[role="listbox"]',
    '[role="dialog"]',
    '[aria-modal="true"]',
].join(', ')

const isInOverlayLayer = (element: HTMLElement | null): boolean =>
    !!element?.closest(OVERLAY_SELECTOR)

/**
 * Whether an element participates in sequential keyboard navigation.
 *
 * The focusable selector alone is not enough: roving-tabindex widgets
 * (Radix Tabs, Menu, radio groups) render inactive items as
 * `tabindex="-1"` — programmatically focusable but not tabbable — and
 * counting them as wrap boundaries lets a real Tab press leave the
 * dialog.
 *
 * `checkVisibility` is feature-detected because jsdom (and other
 * non-rendering environments like happy-dom) do not implement it; the
 * selector list alone is correct there.
 */
const isTabbable = (element: HTMLElement): boolean =>
    element.tabIndex >= 0 &&
    !element.closest('[inert]') &&
    (typeof element.checkVisibility !== 'function' ||
        element.checkVisibility({ visibilityProperty: true }))

export function createFocusTrap(
    container: HTMLElement,
    options: FocusTrapOptions = {}
): FocusTrap {
    const {
        initialFocus,
        returnFocusTo,
        returnFocusOnDeactivate = true,
    } = options

    let isActive = false
    let previouslyFocused: HTMLElement | null = null
    const controller: FocusTrapController = { container }

    const isTopmost = () => activeTraps[activeTraps.length - 1] === controller

    /**
     * Whether an element belongs to a floating layer portaled AFTER the
     * dialog — i.e. opened on top of it. Overlay roles alone are not
     * enough: background navigation menus, always-visible listboxes and
     * the base dialog of a stack also carry them, and focus landing
     * there must be recovered. Document order tells the two apart
     * because floating layers are appended to <body> after the modal
     * portal that renders the dialog.
     */
    const isLaterOverlay = (element: HTMLElement | null): boolean =>
        !!element &&
        isInOverlayLayer(element) &&
        !!(
            container.compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_FOLLOWING
        )

    const getTabbableElements = (): HTMLElement[] =>
        getFocusableElements(container).filter(isTabbable)

    const focusInitialTarget = () => {
        if (initialFocus && container.contains(initialFocus)) {
            safeFocus(initialFocus)
            return
        }
        const tabbables = getTabbableElements()
        safeFocus(tabbables[0] ?? container)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Tab' || event.defaultPrevented) return
        // Let browser shortcuts (Cmd/Ctrl/Alt+Tab) pass through
        if (event.metaKey || event.ctrlKey || event.altKey) return
        if (!isTopmost()) return

        const activeElement = document.activeElement as HTMLElement | null

        if (!container.contains(activeElement)) {
            // Focus inside a floating layer opened on top of the dialog
            // is managed by that layer — e.g. a Radix select closes on
            // Tab and restores focus to its trigger inside the dialog
            if (isLaterOverlay(activeElement)) return
            // Focus escaped the dialog entirely (the focused element
            // was removed, or focus fell to <body>, where no focusin
            // fires): pull it back on the next Tab
            event.preventDefault()
            const tabbables = getTabbableElements()
            if (event.shiftKey) {
                safeFocus(tabbables[tabbables.length - 1] ?? container)
            } else {
                safeFocus(tabbables[0] ?? container)
            }
            return
        }

        const tabbables = getTabbableElements()
        if (tabbables.length === 0) {
            event.preventDefault()
            safeFocus(container)
            return
        }

        const currentIndex = tabbables.indexOf(activeElement as HTMLElement)

        if (event.shiftKey) {
            // Focus on the first tabbable (or outside the tab order, e.g.
            // the dialog container itself) would shift out of the dialog
            if (currentIndex <= 0) {
                event.preventDefault()
                safeFocus(tabbables[tabbables.length - 1])
            }
        } else if (
            currentIndex === -1 ||
            currentIndex === tabbables.length - 1
        ) {
            // Focus on the last tabbable (or outside the tab order) would
            // tab out of the dialog
            event.preventDefault()
            safeFocus(tabbables[0])
        }
    }

    const handleFocusIn = (event: FocusEvent) => {
        if (!isTopmost()) return
        const target = event.target as HTMLElement | null
        if (!target || container.contains(target)) return
        // Floating layers opened on top of the dialog (menus, selects,
        // nested dialogs) own their focus while open and restore it
        // into the dialog on close
        if (isLaterOverlay(target)) return
        focusInitialTarget()
    }

    const activate = () => {
        if (isActive) return
        isActive = true
        activeTraps.push(controller)
        previouslyFocused = document.activeElement as HTMLElement | null
        // Bubble phase on document: handlers inside the dialog that
        // consume Tab (editors with Tab-to-indent, autocomplete
        // accept) run first, and the trap wraps only when nobody
        // prevented it. Recovery still works because keydown from
        // <body> or an escaped element bubbles to document
        document.addEventListener('keydown', handleKeyDown)
        document.addEventListener('focusin', handleFocusIn)
        // Keep focus that a consumer moved into the dialog during commit
        // (e.g. React's autoFocus); an explicit initialFocus still wins
        if (initialFocus || !container.contains(document.activeElement)) {
            focusInitialTarget()
        }
    }

    const deactivate = () => {
        if (!isActive) return
        isActive = false
        const index = activeTraps.indexOf(controller)
        if (index !== -1) {
            activeTraps.splice(index, 1)
        }
        document.removeEventListener('keydown', handleKeyDown)
        document.removeEventListener('focusin', handleFocusIn)
        if (returnFocusOnDeactivate) {
            // returnFocusTo (the opener captured before the dialog
            // mounted) wins; fall back to whatever was focused at
            // activation
            const restoreTarget = [returnFocusTo, previouslyFocused].find(
                (element) => element?.isConnected
            )
            safeFocus(restoreTarget ?? null)
        }
        previouslyFocused = null
    }

    return { activate, deactivate }
}
