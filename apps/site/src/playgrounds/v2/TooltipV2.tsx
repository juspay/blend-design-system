import {
    ButtonV2,
    ButtonV2Type,
    TooltipV2,
    TooltipV2Align,
    TooltipV2Side,
    TooltipV2Size,
    TooltipV2SlotDirection,
    type TooltipV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    number,
    omit,
    options,
    slot,
    text,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<TooltipV2Props, object>({
    name: 'TooltipV2',
    component: TooltipV2,
    initial: { content: 'Success rate over the last 24 hours' },
    defaults: {
        size: TooltipV2Size.SM,
        side: TooltipV2Side.TOP,
        align: TooltipV2Align.CENTER,
        slotDirection: TooltipV2SlotDirection.LEFT,
        showArrow: true,
        delayDuration: 300,
        offset: 5,
    },
    controls: {
        content: text('Content'),
        size: options('Appearance', { TooltipV2Size }),
        ...toggles('Appearance', ['showArrow']),
        ...toggles('State', ['open']),
        delayDuration: number('Behaviour', { min: 0, step: 100 }),
        ...toggles('Behaviour', ['disableInteractive']),
        side: options('Layout', { TooltipV2Side }),
        align: options('Layout', { TooltipV2Align }),
        offset: number('Layout'),
        maxWidth: text('Layout'),
        ...toggles('Layout', ['fullWidth']),
        slot: slot('Slots'),
        slotDirection: options('Slots', { TooltipV2SlotDirection }),
        children: omit('A ButtonV2. Hover or focus it to see the tooltip.'),
    },
    events: ['onOpenChange'],
    presets: { 'Always open': { open: true } },
    render: (props) => (
        <TooltipV2 {...props}>
            <ButtonV2 text="98.2%" buttonType={ButtonV2Type.SECONDARY} />
        </TooltipV2>
    ),
    code: {
        imports: ['ButtonV2'],
        props: { children: '<ButtonV2 text="98.2%" />' },
    },
})
