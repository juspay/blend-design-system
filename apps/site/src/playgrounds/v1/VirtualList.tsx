import {
    VirtualList,
    type VirtualListItem,
    type VirtualListProps,
} from '@juspay/blend-design-system'
import Block from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../../packages/blend/lib/components/Text/Text'
import {
    definePlayground,
    number,
    omit,
    toggles,
} from '../../engine/definePlayground'
import { infiniteScroll, usePages } from '../paging'

type Order = VirtualListItem & { name: string }

const createOrders = (count: number): Order[] =>
    Array.from({ length: count }, (_, index) => ({
        id: index,
        name: `order_${index + 1}`,
    }))

const ORDERS = createOrders(10_000)
const PAGE_SIZE = 50

/** 10,000 rows at once, or 50 at a time while `hasMore` is on. */
const Orders = (props: Partial<VirtualListProps<Order>>) => {
    const isPaged = props.hasMore === true
    const paging = usePages(isPaged, props.onEndReached)
    return (
        <VirtualList
            {...props}
            hasMore={paging.hasMore}
            onEndReached={paging.onEndReached}
            items={
                isPaged ? createOrders((paging.pages + 1) * PAGE_SIZE) : ORDERS
            }
            renderItem={({ item }) => (
                <Block paddingX={12} paddingY={8}>
                    <Text variant="body.md">{item.name}</Text>
                </Block>
            )}
        />
    )
}

export default definePlayground<VirtualListProps<Order>>({
    name: 'VirtualList',
    component: Orders,
    initial: { height: 240, itemHeight: 40 },
    defaults: { overscan: 20, endReachedThreshold: 200 },
    controls: {
        height: number('Layout', { min: 0 }),
        itemHeight: number('Layout', { min: 1 }),
        overscan: number('Behaviour', { min: 0 }),
        endReachedThreshold: number('Behaviour', { min: 0 }),
        ...toggles('State', ['isLoading']),
        hasMore: infiniteScroll(),
        items: omit('10,000 orders, to show that only visible rows render.'),
        renderItem: omit('Takes a function that draws each row.'),
        paginationKey: omit('Restarts loading when the data is replaced.'),
    },
    events: ['onEndReached'],
    presets: { 'Infinite scroll': { hasMore: true } },
    previewWidth: '320px',
    code: {
        setup: `const orders = Array.from({ length: 10_000 }, (_, index) => ({
    id: index,
    name: \`order_\${index + 1}\`,
}))`,
        props: { items: 'orders', renderItem: '({ item }) => item.name' },
    },
})
