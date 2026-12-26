import { useRef, useState, type ComponentType } from 'react'
import { toggle, withHint } from '../engine/definePlayground'

const MAX_PAGES = 5
const LOAD_TIME = 600

/** Stands in for a server that returns one more page at a time. */
export const usePages = (isEnabled: boolean, onEndReached?: () => void) => {
    const [pages, setPages] = useState(0)
    const isLoading = useRef(false)
    const hasMore = isEnabled && pages < MAX_PAGES
    return {
        pages: isEnabled ? pages : 0,
        hasMore,
        onEndReached: () => {
            if (!hasMore || isLoading.current) return
            isLoading.current = true
            onEndReached?.()
            setTimeout(() => {
                isLoading.current = false
                setPages((current) => current + 1)
            }, LOAD_TIME)
        },
    }
}

// The V2 selects only virtualise lists of more than 20 items.
const PAGE_SIZE = 30

const createItems = (from: number, count: number) =>
    Array.from({ length: count }, (_, index) => ({
        label: `Gateway ${from + index + 1}`,
        value: `gateway-${from + index + 1}`,
    }))

/** Long enough to scroll, so reaching the end loads the next page. */
export const FIRST_PAGE = [{ items: createItems(0, PAGE_SIZE) }]

type PagedProps = {
    items?: { items: object[] }[]
    hasMore?: boolean
    onEndReached?: () => void
}

/** Makes a select load more items while its `hasMore` control is on. */
export const withPaging = <Props,>(
    Component: ComponentType<Props>
): ComponentType<Props> => {
    const Paged = (props: Props) => {
        const { items = [], hasMore, onEndReached } = props as PagedProps
        const paging = usePages(hasMore === true, onEndReached)
        const extra = createItems(PAGE_SIZE, paging.pages * PAGE_SIZE)
        const pagedItems = extra.length ? [...items, { items: extra }] : items
        return (
            <Component
                {...props}
                items={pagedItems}
                hasMore={paging.hasMore}
                onEndReached={paging.onEndReached}
            />
        )
    }
    return Paged
}

/**
 * The `hasMore` control for anything wrapped with paging. The dropdown selects
 * only report the end of the list while they are virtualised.
 */
export const infiniteScroll = (hint = 'Loads more as you scroll.') => ({
    ...withHint(toggle('Behaviour'), hint),
    companions: { onEndReached: '() => {\n    // Fetch the next page.\n}' },
})

export const NEEDS_VIRTUALIZATION =
    'Loads more as you scroll. Needs enableVirtualization.'
