import { Sidebar, type SidebarProps } from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    list,
    number,
    omit,
    slot,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'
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

export default definePlayground<SidebarProps, object>({
    name: 'Sidebar',
    component: Sidebar,
    initial: {
        data: NAVIGATION,
        topbar: 'tag',
        activeItem: 'home',
        isExpanded: true,
    },
    defaults: {
        isTopbarVisible: true,
        showLeftPanel: true,
        sidebarCollapseKey: '/',
    },
    controls: {
        merchantInfo: merchantInfo(),
        leftPanel: secondarySidebar(),
        ...texts('State', ['activeItem']),
        ...toggles('State', ['isExpanded', 'isTopbarVisible']),
        expandedItems: list('State'),
        ...toggles('Appearance', [
            'showLeftPanel',
            'showHierarchyLines',
            'iconOnlyMode',
        ]),
        hierarchyLineBorderRadius: number('Appearance', { min: 0 }),
        ...toggles('Behaviour', [
            'enableTopbarAutoHide',
            'disableIntermediateState',
            'hideOnIconOnlyToggle',
            'enableVirtualization',
            'showPrimaryActionButton',
        ]),
        ...texts('Behaviour', ['sidebarCollapseKey']),
        topbar: slot('Slots'),
        sidebarTopSlot: slot('Slots'),
        footer: slot('Slots'),
        rightActions: smallScreenSlot(),
        data: navigationData(),
        virtualization: json('Data'),
        children: omit('The page itself.'),
        defaultIsExpanded: omit('The uncontrolled version of isExpanded.'),
        defaultActiveItem: omit('The uncontrolled version of activeItem.'),
        defaultExpandedItems: omit(
            'The uncontrolled version of expandedItems.'
        ),
        defaultIsTopbarVisible: omit(
            'The uncontrolled version of isTopbarVisible.'
        ),
        primaryActionButtonProps: omit(
            'Adds attributes to the mobile action button.'
        ),
        panelOnlyMode: omit(IGNORED),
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
            <Sidebar {...props}>
                <PageContent />
            </Sidebar>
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
