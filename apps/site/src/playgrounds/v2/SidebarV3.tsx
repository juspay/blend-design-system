import { SidebarV3, type SidebarV3Props } from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    list,
    number,
    omit,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'
import {
    ICON_NOTE,
    merchantInfo,
    NAVIGATION,
    navigationData,
    PageContent,
    PageFrame,
    secondarySidebar,
    smallScreenSlot,
} from '../navigation'

export default definePlayground<SidebarV3Props>({
    name: 'SidebarV3',
    component: SidebarV3,
    initial: {
        data: NAVIGATION,
        activeItem: 'home',
        isExpanded: true,
        height: '420px',
        topStrip: 'tag',
        topStripLabel: 'Account',
    },
    defaults: { isTopbarVisible: true, sidebarCollapseKey: '/' },
    controls: {
        merchantInfo: merchantInfo(),
        secondarySidebar: secondarySidebar(),
        ...texts('State', ['activeItem']),
        ...toggles('State', ['isExpanded', 'isTopbarVisible']),
        expandedItems: list('State'),
        ...toggles('Behaviour', [
            'enableTopbarAutoHide',
            'enableIntermediateState',
            'enableVirtualization',
            'showMobilePrimaryActionButton',
        ]),
        ...texts('Behaviour', ['sidebarCollapseKey']),
        ...toggles('Appearance', ['showHierarchyLines']),
        hierarchyLineBorderRadius: number('Appearance', { min: 0 }),
        ...texts('Layout', ['height']),
        sidebarTopSlot: slot('Slots'),
        topbar: slot('Slots'),
        rightActions: smallScreenSlot(),
        footer: slot('Slots'),
        topStrip: slot('Slots'),
        sidebarSearch: slot('Slots'),
        topStripLabel: text('Content'),
        search: text('Content', {
            as: (value, emit) => ({
                value,
                onChange: emit('search.onChange'),
                shortcut: '⌘K',
            }),
            asCode: (code) =>
                `{ value: ${code}, onChange: () => {}, shortcut: '⌘K' }`,
        }),
        data: navigationData(),
        virtualization: json('Data'),
        defaultIsExpanded: omit('The uncontrolled version of isExpanded.'),
        defaultActiveItem: omit('The uncontrolled version of activeItem.'),
        defaultExpandedItems: omit(
            'The uncontrolled version of expandedItems.'
        ),
        defaultIsTopbarVisible: omit(
            'The uncontrolled version of isTopbarVisible.'
        ),
        mobilePrimaryActionButtonProps: omit(
            'Adds attributes to the mobile action button.'
        ),
    },
    bind: {
        onActiveItemChange: (activeItem) => ({ activeItem }),
        onExpandedChange: (isExpanded) => ({ isExpanded }),
        onExpandedItemsChange: (expandedItems) => ({ expandedItems }),
        onTopbarVisibilityChange: (isTopbarVisible) => ({ isTopbarVisible }),
    },
    events: ['onSidebarStateChange', 'onItemExpand'],
    presets: {
        Collapsed: { isExpanded: false },
        'Nested with lines': {
            activeItem: 'payments/orders',
            expandedItems: ['payments'],
            showHierarchyLines: true,
        },
    },
    previewWidth: '100%',
    render: (props) => (
        <PageFrame height={420}>
            <SidebarV3 {...props}>
                <PageContent />
            </SidebarV3>
        </PageFrame>
    ),
    code: {
        setup: ({ value }) => `${ICON_NOTE}
const [activeItem, setActiveItem] = useState<string | null>(
    ${value('activeItem') ?? 'null'}
)
const [isExpanded, setIsExpanded] = useState(${value('isExpanded') ?? 'false'})`,
        props: {
            activeItem: 'activeItem',
            onActiveItemChange: 'setActiveItem',
            isExpanded: 'isExpanded',
            onExpandedChange: 'setIsExpanded',
            children: 'Your page goes here.',
        },
    },
})
