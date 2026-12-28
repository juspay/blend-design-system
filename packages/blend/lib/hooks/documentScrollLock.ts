/**
 * The single owner of the `<html>` / `<body>` styles that freeze the page
 * behind an open surface.
 *
 * `useScrollLock` and `useDropdownInteractionLock` are routinely active at the
 * same time (a select runs one in its trigger and the other in its menu).
 * Pinning `<body>` collapses the document, so a second lock that measured for
 * itself would read `scrollY === 0` and send the page to the top. Only the
 * first lock measures and applies; only the last one restores.
 */

type SavedStyle = {
    element: HTMLElement
    property: string
    /** What the page had before the lock. */
    value: string
    priority: string
    /** What the lock wrote, as the browser serialised it. */
    applied: string
}

type LockState = {
    count: number
    scrollX: number
    scrollY: number
    saved: SavedStyle[]
}

// Kept on `window`, not in module scope: micro-frontends can each bundle their
// own copy of Blend. With a count per copy, the second copy would save the
// first one's lock styles as "the page's own" and restore them after the first
// had already unlocked, leaving the page frozen.
const STATE_KEY = Symbol.for('@juspay/blend-design-system/document-scroll-lock')

const getState = (): LockState => {
    const host = window as unknown as Record<symbol, LockState | undefined>
    return (host[STATE_KEY] ??= { count: 0, scrollX: 0, scrollY: 0, saved: [] })
}

const applyStyle = (
    element: HTMLElement,
    property: string,
    lockedValue: string
): SavedStyle => {
    const { style } = element
    const value = style.getPropertyValue(property)
    const priority = style.getPropertyPriority(property)
    style.setProperty(property, lockedValue)

    return {
        element,
        property,
        value,
        priority,
        applied: style.getPropertyValue(property),
    }
}

const restoreStyle = ({
    element,
    property,
    value,
    priority,
    applied,
}: SavedStyle) => {
    const { style } = element

    // Something else (vaul, the host app) has taken this property over since;
    // it is no longer ours to put back.
    if (
        style.getPropertyValue(property) !== applied ||
        style.getPropertyPriority(property) !== ''
    ) {
        return
    }

    if (value) {
        style.setProperty(property, value, priority)
    } else {
        style.removeProperty(property)
    }
}

const applyLock = (state: LockState) => {
    const html = document.documentElement
    const { body } = document

    state.scrollX = window.scrollX
    state.scrollY = window.scrollY

    // Longhands, not `overflow` / `overscroll-behavior`: a shorthand reads back
    // as '' when only one axis is set, so `overflow-y: scroll` would be lost.
    state.saved = [
        applyStyle(html, 'overflow-x', 'hidden'),
        applyStyle(html, 'overflow-y', 'hidden'),
        applyStyle(html, 'overscroll-behavior-x', 'none'),
        applyStyle(html, 'overscroll-behavior-y', 'none'),
        applyStyle(html, 'touch-action', 'none'),
        applyStyle(body, 'overflow-x', 'hidden'),
        applyStyle(body, 'overflow-y', 'hidden'),
        applyStyle(body, 'position', 'fixed'),
        applyStyle(body, 'top', `-${state.scrollY}px`),
        applyStyle(body, 'left', `-${state.scrollX}px`),
        applyStyle(body, 'width', '100%'),
        applyStyle(body, 'height', '100%'),
    ]
}

const removeLock = (state: LockState) => {
    state.saved.forEach(restoreStyle)
    state.saved = []
    window.scrollTo(state.scrollX, state.scrollY)
}

/**
 * Freezes page scrolling until the returned function is called. Locks nest in
 * any order; calling the same release twice is a no-op. Browser only: call it
 * from an effect.
 */
export const acquireDocumentScrollLock = (): (() => void) => {
    const state = getState()
    state.count += 1
    if (state.count === 1) applyLock(state)

    let released = false

    return () => {
        if (released) return
        released = true

        state.count -= 1
        if (state.count === 0) removeLock(state)
    }
}
