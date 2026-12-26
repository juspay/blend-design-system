import {
    Button,
    ButtonType,
    Tooltip,
    TooltipAlign,
    TooltipSide,
    TooltipSize,
    TooltipSlotDirection,
    type TooltipProps,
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

export default definePlayground<TooltipProps, object>({
    name: 'Tooltip',
    component: Tooltip,
    initial: { content: 'Success rate over the last 24 hours' },
    defaults: {
        size: TooltipSize.SMALL,
        side: TooltipSide.TOP,
        align: TooltipAlign.CENTER,
        slotDirection: TooltipSlotDirection.LEFT,
        showArrow: true,
        delayDuration: 300,
        offset: 5,
    },
    controls: {
        content: text('Content'),
        size: options('Appearance', { TooltipSize }),
        ...toggles('Appearance', ['showArrow']),
        ...toggles('State', ['open']),
        delayDuration: number('Behaviour', { min: 0, step: 100 }),
        ...toggles('Behaviour', ['disableInteractive']),
        side: options('Layout', { TooltipSide }),
        align: options('Layout', { TooltipAlign }),
        offset: number('Layout'),
        maxWidth: text('Layout'),
        ...toggles('Layout', ['fullWidth']),
        slot: slot('Slots'),
        slotDirection: options('Slots', { TooltipSlotDirection }),
        children: omit('A Button. Hover or focus it to see the tooltip.'),
    },
    presets: { 'Always open': { open: true } },
    render: (props) => (
        <Tooltip {...props}>
            <Button text="98.2%" buttonType={ButtonType.SECONDARY} />
        </Tooltip>
    ),
    code: {
        imports: ['Button'],
        props: { children: '<Button text="98.2%" />' },
    },
})
