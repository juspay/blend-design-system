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
 * Stack of active traps. Only the topmost trap recovers focus that falls
 * out of its container, so stacked dialogs (a modal opening a modal)
 * never fight over focus.
 */
const activeTraps: FocusTrapController[] = []

// jsdom performs no layout, so geometry-based visibility checks would
// wrongly drop every element; tests rely on the selector alone.
const IS_JSDOM =
    typeof navigator !== 'undefined' && navigator.userAgent.includes('jsdom')

export function createFocusTrap(
    container: HTMLElement,
    options: FocusTrapOptions = {}
): FocusTrap {
    const { initialFocus, returnFocusOnDeactivate = true } = options

    let isActive = false
    let previouslyFocused: HTMLElement | null = null
    const controller: FocusTrapController = { container }

    const isTopmost = () => activeTraps[activeTraps.length - 1] === controller

    const getTabbableElements = (): HTMLElement[] => {
        const focusables = getFocusableElements(container)
        if (IS_JSDOM) return focusables
        return focusables.filter(
            (element) => element.getClientRects().length > 0
        )
    }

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

        const tabbables = getTabbableElements()
        if (tabbables.length === 0) {
            event.preventDefault()
            safeFocus(container)
            return
        }

        const currentIndex = tabbables.indexOf(
            document.activeElement as HTMLElement
        )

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
        // Only recover when focus falls out of the dialog entirely (the
        // focused element was removed, or a click landed on a non-focusable
        // region). Focus deliberately moved to another element — including
        // portals owned by nested overlays such as selects and menus — is
        // left alone.
        if (target !== document.body && target !== document.documentElement) {
            return
        }
        focusInitialTarget()
    }

    const activate = () => {
        if (isActive) return
        isActive = true
        activeTraps.push(controller)
        previouslyFocused = document.activeElement as HTMLElement | null
        container.addEventListener('keydown', handleKeyDown)
        document.addEventListener('focusin', handleFocusIn)
        focusInitialTarget()
    }

    const deactivate = () => {
        if (!isActive) return
        isActive = false
        const index = activeTraps.indexOf(controller)
        if (index !== -1) {
            activeTraps.splice(index, 1)
        }
        container.removeEventListener('keydown', handleKeyDown)
        document.removeEventListener('focusin', handleFocusIn)
        if (returnFocusOnDeactivate && previouslyFocused?.isConnected) {
            safeFocus(previouslyFocused)
        }
        previouslyFocused = null
    }

    return { activate, deactivate }
}
