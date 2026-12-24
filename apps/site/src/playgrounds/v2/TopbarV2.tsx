import { TopbarV2, type TopbarV2Props } from '@juspay/blend-design-system'
import {
    definePlayground,
    omit,
    slot,
    toggle,
    toggles,
    withHint,
} from '../../engine/definePlayground'
import {
    merchantInfo,
    PageFrame,
    secondarySidebar,
    smallScreenSlot,
} from '../navigation'

const RESERVED = 'Reserved by Blend. It has no effect yet.'

export default definePlayground<TopbarV2Props>({
    name: 'TopbarV2',
    component: TopbarV2,
    initial: { isVisible: true, topbar: 'tag' },
    controls: {
        merchantInfo: merchantInfo(),
        secondarySidebar: secondarySidebar(),
        ...toggles('State', ['isVisible', 'isExpanded']),
        showBackButton: withHint(toggle('Behaviour'), 'Small screens only.'),
        topbar: slot('Slots'),
        leftAction: smallScreenSlot(),
        rightActions: smallScreenSlot(),
        sidebarTopSlot: slot('Slots'),
        defaultIsVisible: omit('The uncontrolled version of isVisible.'),
        showToggleButton: omit(RESERVED),
        panelOnlyMode: omit(RESERVED),
        ariaControls: omit(RESERVED),
    },
    bind: { onVisibilityChange: (isVisible) => ({ isVisible }) },
    events: ['onBackClick'],
    previewWidth: '100%',
    render: (props) => (
        <PageFrame height={120}>
            <TopbarV2 {...props} />
        </PageFrame>
    ),
})
