import { useEffect, useRef } from 'react'
import { createFocusTrap } from '../utils/accessibility/focus-trap'

export interface UseFocusTrapOptions {
    /** Activates the trap while true and a container is registered. */
    enabled: boolean
    /**
     * Trapped region. `null` keeps the hook idle — used by modals on the
     * mobile path, where the drawer implementation manages focus itself.
     */
    container: HTMLElement | null
    /** Element to focus on activation instead of the first focusable element. */
    initialFocusRef?: React.RefObject<HTMLElement | null>
    /**
     * Element to return focus to on deactivation. Modal owners pass the
     * element focused before the dialog opened; without it, focus that
     * React moved into the dialog during commit (`autoFocus`) becomes
     * the restore target instead of the opener.
     */
    returnFocusTo?: HTMLElement | null
}

/**
 * React lifecycle wrapper around `createFocusTrap`. The trap activates
 * once `enabled` and `container` are both set and deactivates — restoring
 * focus to `returnFocusTo` (or the element focused before activation) —
 * when either goes away.
 */
export function useFocusTrap({
    enabled,
    container,
    initialFocusRef,
    returnFocusTo,
}: UseFocusTrapOptions): void {
    // Latest-ref pattern: `initialFocusRef` must stay out of the effect
    // deps. Consumers may rebuild the ref object every render (inline
    // `{ current: el }`, `createRef()` in render, memo-less wrappers),
    // and re-creating the trap on each re-render would deactivate it
    // (restoring focus to the opener) and re-activate it (moving focus
    // to the initial target), ripping focus out on every keystroke.
    // The ref-update effect below is declared before the trap effect so
    // it always runs first in each commit.
    const initialFocusRefRef = useRef(initialFocusRef)
    useEffect(() => {
        initialFocusRefRef.current = initialFocusRef
    })

    useEffect(() => {
        if (!enabled || !container) return
        const trap = createFocusTrap(container, {
            initialFocus: initialFocusRefRef.current?.current,
            returnFocusTo,
        })
        trap.activate()
        return () => trap.deactivate()
    }, [enabled, container, returnFocusTo])
}
