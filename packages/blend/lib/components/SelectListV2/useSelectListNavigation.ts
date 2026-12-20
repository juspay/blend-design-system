import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, RefObject } from 'react'
import type { VirtualListRef } from '../VirtualList/types'
import type { SelectListV2FocusTarget } from './utils'

export type UseSelectListNavigationOptions = {
    targets: SelectListV2FocusTarget[]
    /** Present only while virtualized; lets far jumps scroll a row into existence. */
    virtualListRef?: RefObject<VirtualListRef | null>
    /**
     * Receives printable keys typed while the listbox has focus, mirroring how
     * the dropdown menus redirect typing into their search input. Omit when
     * the list has no search.
     */
    onTypeahead?: (key: string) => void
    /** Fires Enter/Space on the active option. */
    onActivate?: (value: string) => void
    /** The focusable listbox element that carries aria-activedescendant. */
    containerRef?: RefObject<HTMLElement | null>
    /**
     * Seeds and re-syncs the active option from the controlled selection.
     * The active option starts on this value's row (falling back to the
     * first enabled row) and follows the value whenever it changes, so
     * aria-activedescendant never points at an option the consumer never
     * selected.
     */
    activeValue?: string
}

const getFirstEnabled = (targets: SelectListV2FocusTarget[]): number =>
    targets.find((target) => !target.disabled)?.itemIndex ?? -1

const findValueIndex = (
    targets: SelectListV2FocusTarget[],
    value: string | null
): number => {
    if (value === null) return -1
    return (
        targets.find((target) => target.value === value && !target.disabled)
            ?.itemIndex ?? -1
    )
}

/**
 * aria-activedescendant navigation over an always-visible option list.
 *
 * The listbox itself is the single tab stop and keeps DOM focus; the active
 * option is tracked with aria-activedescendant, so a virtualized row that
 * unmounts mid-scroll can never strand focus on `document.body`. Arrow/Home/
 * End move the active option and skip disabled rows; Enter and Space activate
 * it, and a printed key is routed to the search input when one exists.
 */
export const useSelectListNavigation = ({
    targets,
    virtualListRef,
    onTypeahead,
    onActivate,
    containerRef,
    activeValue,
}: UseSelectListNavigationOptions) => {
    const reSyncValue = activeValue && activeValue !== '' ? activeValue : null
    const [activeItemIndex, setActiveItemIndex] = useState(() => {
        const selected = findValueIndex(targets, reSyncValue)
        return selected !== -1 ? selected : getFirstEnabled(targets)
    })
    const itemRefs = useRef(new Map<number, HTMLElement>())
    const pendingScrollRef = useRef<{
        itemIndex: number
        value: string
    } | null>(null)
    // Stable per-row ref callbacks, so rows are not detached on every render.
    const refCallbacks = useRef(
        new Map<
            number,
            {
                value: string
                callback: (node: HTMLElement | null) => void
            }
        >()
    )

    const firstEnabled = getFirstEnabled(targets)

    // Search and pagination reshape the list; keep the active option on a row
    // that still exists and is still selectable.
    useEffect(() => {
        setActiveItemIndex((current) =>
            targets.some(
                (target) => target.itemIndex === current && !target.disabled
            )
                ? current
                : firstEnabled
        )

        const liveIndices = new Set(targets.map((target) => target.itemIndex))

        // `itemIndex` is positional, not a stable id. If the list reshapes
        // before a pending virtualized row mounts (typing into search is the
        // common case), a different item can land on that ordinal and would be
        // scrolled to later, yanking the list out from under the user.
        if (pendingScrollRef.current !== null) {
            const pendingTarget = targets.find(
                (target) =>
                    target.itemIndex === pendingScrollRef.current?.itemIndex
            )
            if (
                !pendingTarget ||
                pendingTarget.value !== pendingScrollRef.current.value
            ) {
                pendingScrollRef.current = null
            }
        }

        // Infinite scroll keeps minting new ordinals; without pruning, one
        // closure per row ever seen is retained for the life of the component.
        refCallbacks.current.forEach((_, itemIndex) => {
            if (!liveIndices.has(itemIndex)) {
                refCallbacks.current.delete(itemIndex)
                itemRefs.current.delete(itemIndex)
            }
        })
    }, [targets, firstEnabled])

    // The controlled selection changed; move the active option to match.
    // Guarded by the previous value because `targets` gets a new identity on
    // every render (search, pagination, parent re-render) and must never
    // re-center the active option while the user is navigating.
    const previousActiveValueRef = useRef(reSyncValue)
    useEffect(() => {
        if (previousActiveValueRef.current === reSyncValue) return
        previousActiveValueRef.current = reSyncValue
        if (reSyncValue === null) return
        const next = findValueIndex(targets, reSyncValue)
        if (next !== -1) setActiveItemIndex(next)
    }, [reSyncValue, targets])

    const registerItemRef = useCallback(
        (itemIndex: number, value: string, node: HTMLElement | null) => {
            if (!node) {
                itemRefs.current.delete(itemIndex)
                return
            }
            itemRefs.current.set(itemIndex, node)
            // A virtualized row requested below only mounts now, already
            // positioned by `VirtualList.scrollToIndex`.
            if (
                pendingScrollRef.current?.itemIndex === itemIndex &&
                pendingScrollRef.current.value === value
            ) {
                pendingScrollRef.current = null
                // jsdom does not implement scrollIntoView; it is only ever a
                // no-op correction on top of the scroll that already happened.
                node.scrollIntoView?.({ block: 'nearest' })
            }
        },
        []
    )

    const getItemRef = useCallback(
        (itemIndex: number, value: string) => {
            const cached = refCallbacks.current.get(itemIndex)
            if (cached?.value === value) return cached.callback
            const callback = (node: HTMLElement | null) =>
                registerItemRef(itemIndex, value, node)
            refCallbacks.current.set(itemIndex, { value, callback })
            return callback
        },
        [registerItemRef]
    )

    const activateItem = useCallback(
        (itemIndex: number) => {
            const target = targets.find(
                (candidate) => candidate.itemIndex === itemIndex
            )
            if (!target) return

            setActiveItemIndex(itemIndex)

            const mounted = itemRefs.current.get(itemIndex)
            if (mounted) {
                // Optional call: jsdom has no scrollIntoView implementation.
                mounted.scrollIntoView?.({ block: 'nearest' })
                return
            }

            pendingScrollRef.current = { itemIndex, value: target.value }
            virtualListRef?.current?.scrollToIndex(target.rowIndex)
        },
        [targets, virtualListRef]
    )

    const focusFirstItem = useCallback(() => {
        if (firstEnabled !== -1) activateItem(firstEnabled)
        containerRef?.current?.focus()
    }, [activateItem, containerRef, firstEnabled])

    const moveBy = useCallback(
        (delta: number) => {
            const enabled = targets.filter((target) => !target.disabled)
            if (enabled.length === 0) return

            const currentPosition = enabled.findIndex(
                (target) => target.itemIndex === activeItemIndex
            )
            const nextPosition =
                currentPosition === -1
                    ? delta > 0
                        ? 0
                        : enabled.length - 1
                    : Math.min(
                          Math.max(currentPosition + delta, 0),
                          enabled.length - 1
                      )

            activateItem(enabled[nextPosition].itemIndex)
        },
        [activeItemIndex, activateItem, targets]
    )

    const moveToEdge = useCallback(
        (edge: 'first' | 'last') => {
            const enabled = targets.filter((target) => !target.disabled)
            if (enabled.length === 0) return
            activateItem(
                edge === 'first'
                    ? enabled[0].itemIndex
                    : enabled[enabled.length - 1].itemIndex
            )
        },
        [activateItem, targets]
    )

    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            // A focused row already handled Enter/Space as a toggle.
            if (e.defaultPrevented) return

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault()
                    moveBy(1)
                    return
                case 'ArrowUp':
                    e.preventDefault()
                    moveBy(-1)
                    return
                case 'Home':
                    e.preventDefault()
                    moveToEdge('first')
                    return
                case 'End':
                    e.preventDefault()
                    moveToEdge('last')
                    return
                case 'Enter':
                case ' ': {
                    e.preventDefault()
                    const target = targets.find(
                        (candidate) => candidate.itemIndex === activeItemIndex
                    )
                    if (target && !target.disabled) onActivate?.(target.value)
                    return
                }
                default:
                    break
            }

            if (!onTypeahead) return
            if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return
            e.preventDefault()
            onTypeahead(e.key)
        },
        [activeItemIndex, moveBy, moveToEdge, onActivate, onTypeahead, targets]
    )

    return {
        activeItemIndex,
        activateItem,
        getItemRef,
        handleKeyDown,
        focusFirstItem,
    }
}
