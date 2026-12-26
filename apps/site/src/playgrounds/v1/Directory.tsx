import { Directory, type DirectoryProps } from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    list,
    number,
    omit,
    text,
    toggles,
} from '../../engine/definePlayground'
import { ICON_NOTE, NAVIGATION, navigationData } from '../navigation'

const PAGED = 'Only applies with onEndReached.'

export default definePlayground<DirectoryProps>({
    name: 'Directory',
    component: Directory,
    initial: {
        directoryData: NAVIGATION,
        activeItem: 'payments/orders',
        expandedItems: ['payments'],
        ariaLabel: 'Workspace',
    },
    controls: {
        ariaLabel: text('Content'),
        activeItem: text('State'),
        expandedItems: list('State'),
        ...toggles('Appearance', [
            'iconOnlyMode',
            'showHierarchyLines',
            'highlightActivePath',
        ]),
        hierarchyLineBorderRadius: number('Appearance', { min: 0 }),
        ...toggles('Behaviour', [
            'enableParentSelection',
            'enableVirtualization',
        ]),
        directoryData: navigationData(),
        appearance: json('Data'),
        virtualization: json('Data'),
        idPrefix: omit('Keeps ids unique when a page has two directories.'),
        defaultActiveItem: omit('The uncontrolled version of activeItem.'),
        defaultExpandedItems: omit(
            'The uncontrolled version of expandedItems.'
        ),
        endReachedThreshold: omit(PAGED),
    },
    bind: {
        onActiveItemChange: (activeItem) => ({ activeItem }),
        onExpandedItemsChange: (expandedItems) => ({ expandedItems }),
    },
    events: ['onItemExpand'],
    presets: {
        'With lines': { showHierarchyLines: true, highlightActivePath: true },
    },
    previewWidth: '260px',
    code: {
        setup: ({ value }) => `${ICON_NOTE}
const [activeItem, setActiveItem] = useState<string | null>(
    ${value('activeItem') ?? 'null'}
)
const [expandedItems, setExpandedItems] = useState<string[]>(
    ${value('expandedItems') ?? '[]'}
)`,
        props: {
            activeItem: 'activeItem',
            onActiveItemChange: 'setActiveItem',
            expandedItems: 'expandedItems',
            onExpandedItemsChange: 'setExpandedItems',
        },
    },
})
