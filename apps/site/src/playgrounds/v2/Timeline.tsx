import {
    Timeline,
    TimelineHeader,
    TimelineLabel,
    TimelineNodeStatus,
    TimelineSubstep,
    type TimelineHeaderProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    options,
    slot,
    texts,
    toggles,
} from '../../engine/definePlayground'

const HEADER_PROPS = [
    'title',
    'timestamp',
    'status',
    'isSelectable',
    'isSelected',
    'leftSlot',
    'rightSlot',
]

/** `Timeline` itself takes only children, so the controls set its first event. */
export default definePlayground<TimelineHeaderProps>({
    name: 'Timeline',
    component: Timeline,
    initial: {
        title: 'Payment captured',
        timestamp: '10:42 AM',
        status: TimelineNodeStatus.SUCCESS,
    },
    controls: {
        ...texts('Content', ['title', 'timestamp']),
        status: options('Appearance', { TimelineNodeStatus }),
        ...toggles('State', ['isSelected']),
        ...toggles('Behaviour', ['isSelectable']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
    },
    events: ['onClick'],
    presets: {
        Selectable: { isSelectable: true, isSelected: true },
        Failed: {
            title: 'Payment failed',
            status: TimelineNodeStatus.ERROR,
        },
    },
    previewWidth: '480px',
    render: (props) => (
        <Timeline>
            <TimelineLabel text="Today" />
            <TimelineHeader {...props} />
            <TimelineSubstep
                title="Authorised by HDFC"
                timestamp="10:41 AM"
                isNestedUnderHeader
            />
            <TimelineHeader
                title="Settlement pending"
                status={TimelineNodeStatus.WARNING}
                timestamp="10:45 AM"
            />
        </Timeline>
    ),
    code: {
        imports: [
            'Timeline',
            'TimelineHeader',
            'TimelineLabel',
            'TimelineNodeStatus',
            'TimelineSubstep',
        ],
        render: ({ tag, value }) => {
            const first = tag('TimelineHeader', HEADER_PROPS)
            const header =
                value('title') === undefined
                    ? first.replace(
                          '<TimelineHeader',
                          '<TimelineHeader title=""'
                      )
                    : first
            return tag(
                'Timeline',
                [],
                `<TimelineLabel text="Today" />
${header}
<TimelineSubstep
    title="Authorised by HDFC"
    timestamp="10:41 AM"
    isNestedUnderHeader
/>
<TimelineHeader
    title="Settlement pending"
    status={TimelineNodeStatus.WARNING}
    timestamp="10:45 AM"
/>`
            )
        },
    },
})
