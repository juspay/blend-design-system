import { Topbar, type TopbarProps } from '@juspay/blend-design-system'
import {
    definePlayground,
    omit,
    slot,
    toggle,
    toggles,
    withHint,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'
import {
    merchantInfo,
    PageFrame,
    secondarySidebar,
    smallScreenSlot,
} from '../navigation'

export default definePlayground<TopbarProps, object>({
    name: 'Topbar',
    component: Topbar,
    initial: { isVisible: true, topbar: 'tag' },
    controls: {
        merchantInfo: merchantInfo(),
        leftPanel: secondarySidebar(),
        ...toggles('State', ['isVisible', 'isExpanded']),
        ...toggles('Behaviour', []),
        showBackButton: withHint(toggle('Behaviour'), 'Small screens only.'),
        topbar: slot('Slots'),
        sidebarTopSlot: slot('Slots'),
        leftAction: smallScreenSlot(),
        rightActions: smallScreenSlot(),
        children: omit('An older name for the topbar slot.'),
        defaultIsVisible: omit('The uncontrolled version of isVisible.'),
        ariaControls: omit('The id of the sidebar the toggle button opens.'),
        showToggleButton: omit(IGNORED),
        panelOnlyMode: omit(IGNORED),
    },
    bind: { onVisibilityChange: (isVisible) => ({ isVisible }) },
    events: ['onBackClick'],
    previewWidth: '100%',
    render: (props) => (
        <PageFrame height={120}>
            <Topbar {...props} />
        </PageFrame>
    ),
})
