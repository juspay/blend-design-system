import {
    Accordion,
    AccordionChevronPosition,
    AccordionItem,
    AccordionType,
    type AccordionItemProps,
    type AccordionProps,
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
type Props = AccordionProps & Omit<AccordionItemProps, 'value' | 'children'>

const ITEM_PROPS = [
    'title',
    'subtext',
    'isDisabled',
    'chevronPosition',
    'triggerSlotWidth',
    'leftSlot',
    'rightSlot',
    'subtextSlot',
    'triggerSlot',
]

const ANSWER = 'Settlements reach your bank account in two working days.'

export default definePlayground<Props>({
    name: 'Accordion',
    component: Accordion,
    initial: { title: 'When do I get paid?' },
    defaults: {
        accordionType: AccordionType.NO_BORDER,
        chevronPosition: AccordionChevronPosition.RIGHT,
    },
    controls: {
        ...texts('Content', ['title', 'subtext']),
        accordionType: options('Appearance', { AccordionType }),
        chevronPosition: options('Appearance', { AccordionChevronPosition }),
        ...toggles('State', ['isDisabled']),
        ...toggles('Behaviour', ['isMultiple']),
        triggerSlotWidth: text('Layout'),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
        subtextSlot: slot('Slots'),
        triggerSlot: slot('Slots'),
        value: omit('Controls which item is open. Left to the accordion here.'),
        defaultValue: omit('The item that starts open.'),
        children: omit('Two AccordionItem elements.'),
    },
    events: ['onValueChange'],
    presets: { Bordered: { accordionType: AccordionType.BORDER } },
    previewWidth: '520px',
    render: ({ accordionType, isMultiple, onValueChange, ...item }) => (
        // Radix cannot switch between one and many open items while mounted.
        <Accordion
            key={String(isMultiple)}
            accordionType={accordionType}
            isMultiple={isMultiple}
            onValueChange={onValueChange}
        >
            <AccordionItem {...item} value="settlement">
                {ANSWER}
            </AccordionItem>
            <AccordionItem value="refunds" title="How do refunds work?">
                Refunds go back to the original payment method.
            </AccordionItem>
        </Accordion>
    ),
    code: {
        imports: ['Accordion', 'AccordionItem'],
        render: ({ tag }) =>
            tag(
                'Accordion',
                ['accordionType', 'isMultiple'],
                `${tag('AccordionItem', ITEM_PROPS, ANSWER).replace('<AccordionItem', '<AccordionItem value="settlement"')}
<AccordionItem value="refunds" title="How do refunds work?">
    Refunds go back to the original payment method.
</AccordionItem>`
            ),
    },
})
