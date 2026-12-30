import { getSharedWindowState } from './sharedWindowState'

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

// With a count per copy of Blend, the second copy would save the first one's
// lock styles as "the page's own" and restore them after the first had already
// unlocked, leaving the page frozen.
const getState = () =>
    getSharedWindowState<LockState>('document-scroll-lock/v1', () => ({
        count: 0,
        scrollX: 0,
        scrollY: 0,
        saved: [],
    }))

const toPx = (value: string) => parseFloat(value) || 0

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

/** The width that keeps `<body>`'s content exactly as wide as it is now. */
const getLockedWidth = (style: CSSStyleDeclaration, scrollX: number) => {
    const margin = toPx(style.marginLeft) + toPx(style.marginRight)
    const padding = toPx(style.paddingLeft) + toPx(style.paddingRight)

    // The added right padding counts towards a border-box width only.
    return style.boxSizing === 'border-box'
        ? `calc(100% + ${scrollX - margin}px)`
        : `calc(100% - ${margin + padding}px)`
}

const applyLock = (state: LockState) => {
    const html = document.documentElement
    const { body } = document

    state.scrollX = window.scrollX
    state.scrollY = window.scrollY

    // `getComputedStyle` is live: read it before the first style is written.
    const bodyStyle = window.getComputedStyle(body)
    const lockedWidth = getLockedWidth(bodyStyle, state.scrollX)
    const lockedPaddingRight = toPx(bodyStyle.paddingRight) + state.scrollX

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
        // <body> now starts above and left of the viewport and clips its
        // overflow, so it has to reach the viewport's far edges or the page
        // beyond it goes blank. It must do so without resizing its content:
        // `height` would stretch percentage-height children, and a wider
        // content box would rewrap the page and move the trigger mid-click.
        applyStyle(body, 'min-height', `calc(100% + ${state.scrollY}px)`),
        applyStyle(body, 'width', lockedWidth),
        applyStyle(body, 'padding-right', `${lockedPaddingRight}px`),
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
