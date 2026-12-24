import {
    AccordionV2,
    AccordionV2ChevronPosition,
    AccordionV2Item,
    AccordionV2Type,
    type AccordionV2ItemProps,
    type AccordionV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

/** The root's props, plus those of its first item. */
type Props = AccordionV2Props & Omit<AccordionV2ItemProps, 'value' | 'children'>

const ROOT_PROPS = [
    'accordionType',
    'isMultiple',
    'width',
    'minWidth',
    'maxWidth',
]

const ITEM_PROPS = [
    'title',
    'subtext',
    'isDisabled',
    'chevronPosition',
    'leftSlot',
    'rightSlot',
    'subtextSlot',
]

const ANSWER = 'Settlements reach your bank account in two working days.'

export default definePlayground<Props>({
    name: 'AccordionV2',
    component: AccordionV2,
    initial: { title: 'When do I get paid?' },
    defaults: {
        accordionType: AccordionV2Type.NO_BORDER,
        chevronPosition: AccordionV2ChevronPosition.RIGHT,
    },
    controls: {
        title: text('Content'),
        subtext: text('Content'),
        accordionType: options('Appearance', { AccordionV2Type }),
        chevronPosition: options('Appearance', { AccordionV2ChevronPosition }),
        ...toggles('State', ['isDisabled']),
        ...toggles('Behaviour', ['isMultiple']),
        ...texts('Layout', ['width', 'minWidth', 'maxWidth']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
        subtextSlot: slot('Slots'),
        value: omit('Controls which item is open. Left to the accordion here.'),
        defaultValue: omit('The item that starts open.'),
        children: omit('Two AccordionV2Item elements.'),
    },
    events: ['onValueChange'],
    presets: { Bordered: { accordionType: AccordionV2Type.BORDER } },
    previewWidth: '520px',
    render: ({
        title,
        subtext,
        isDisabled,
        chevronPosition,
        leftSlot,
        rightSlot,
        subtextSlot,
        ...root
    }) => (
        // Radix cannot switch between one and many open items while mounted.
        <AccordionV2 key={String(root.isMultiple)} {...root}>
            <AccordionV2Item
                value="settlement"
                title={title}
                subtext={subtext}
                isDisabled={isDisabled}
                chevronPosition={chevronPosition}
                leftSlot={leftSlot}
                rightSlot={rightSlot}
                subtextSlot={subtextSlot}
            >
                {ANSWER}
            </AccordionV2Item>
            <AccordionV2Item value="refunds" title="How do refunds work?">
                Refunds go back to the original payment method.
            </AccordionV2Item>
        </AccordionV2>
    ),
    code: {
        imports: ['AccordionV2', 'AccordionV2Item'],
        render: ({ tag, value }) => {
            const first = tag('AccordionV2Item', ITEM_PROPS, ANSWER).replace(
                '<AccordionV2Item',
                `<AccordionV2Item value="settlement"${value('title') === undefined ? ' title=""' : ''}`
            )
            return tag(
                'AccordionV2',
                ROOT_PROPS,
                `${first}
<AccordionV2Item value="refunds" title="How do refunds work?">
    Refunds go back to the original payment method.
</AccordionV2Item>`
            )
        },
    },
})
