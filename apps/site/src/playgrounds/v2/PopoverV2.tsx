import {
    ButtonV2,
    ButtonV2Type,
    PopoverV2,
    PopoverV2Align,
    PopoverV2Side,
    PopoverV2Size,
    type PopoverV2Props,
} from '@juspay/blend-design-system'
import {
    action,
    controlledCode,
    definePlayground,
    number,
    numbers,
    omit,
    options,
    showObject,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<PopoverV2Props>({
    name: 'PopoverV2',
    component: PopoverV2,
    initial: {
        open: false,
        heading: 'Settlement schedule',
        description: 'Payouts run on working days.',
        children: 'Next payout: Monday, 10:00 AM',
    },
    defaults: {
        size: PopoverV2Size.MD,
        side: PopoverV2Side.BOTTOM,
        align: PopoverV2Align.CENTER,
        shadow: 'lg',
        sideOffset: 8,
        alignOffset: 0,
        minWidth: 300,
        showCloseButton: true,
        useDrawerOnMobile: true,
        avoidCollisions: true,
    },
    controls: {
        ...texts('Content', ['heading', 'description', 'children']),
        primaryAction: action('Content', 'primaryAction'),
        secondaryAction: action('Content', 'secondaryAction'),
        size: options('Appearance', { PopoverV2Size }),
        shadow: options('Appearance', [
            'xs',
            'sm',
            'md',
            'lg',
            'xl',
            '2xl',
            'full',
        ]),
        ...toggles('Appearance', ['showCloseButton']),
        ...toggles('State', ['open']),
        skeleton: showObject('State'),
        ...toggles('Behaviour', [
            'asModal',
            'useDrawerOnMobile',
            'avoidCollisions',
        ]),
        side: options('Layout', { PopoverV2Side }),
        align: options('Layout', { PopoverV2Align }),
        sideOffset: number('Layout'),
        alignOffset: number('Layout'),
        ...numbers('Layout', [
            'width',
            'minWidth',
            'maxWidth',
            'height',
            'minHeight',
            'maxHeight',
        ]),
        trigger: omit('A ButtonV2. Any element that opens the popover works.'),
    },
    bind: {
        onOpenChange: (open) => ({ open }),
        onClose: () => ({ open: false }),
    },
    presets: {
        'With actions': { primaryAction: 'Change', secondaryAction: 'Cancel' },
    },
    render: (props) => (
        <PopoverV2
            {...props}
            trigger={
                <ButtonV2
                    text="View schedule"
                    buttonType={ButtonV2Type.SECONDARY}
                />
            }
        />
    ),
    code: {
        ...controlledCode('open', 'onOpenChange'),
        imports: ['ButtonV2'],
        props: {
            open: 'open',
            onOpenChange: 'setOpen',
            trigger: '<ButtonV2 text="View schedule" />',
        },
    },
})
