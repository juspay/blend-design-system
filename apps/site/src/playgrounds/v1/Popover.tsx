import {
    Button,
    ButtonType,
    Popover,
    PopoverSize,
    type PopoverProps,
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

export default definePlayground<PopoverProps, object>({
    name: 'Popover',
    component: Popover,
    initial: {
        open: false,
        heading: 'Settlement schedule',
        description: 'Payouts run on working days.',
        children: 'Next payout: Monday, 10:00 AM',
    },
    defaults: {
        size: PopoverSize.MEDIUM,
        side: 'bottom',
        align: 'center',
        shadow: 'lg',
        sideOffset: 8,
        alignOffset: 0,
        minWidth: 300,
        maxWidth: 400,
        zIndex: 101,
        showCloseButton: true,
        useDrawerOnMobile: true,
        avoidCollisions: true,
    },
    controls: {
        ...texts('Content', ['heading', 'description', 'children']),
        primaryAction: action('Content', 'primaryAction'),
        secondaryAction: action('Content', 'secondaryAction'),
        size: options('Appearance', { PopoverSize }),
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
        side: options('Layout', ['top', 'right', 'bottom', 'left']),
        align: options('Layout', ['start', 'center', 'end']),
        sideOffset: number('Layout'),
        alignOffset: number('Layout'),
        ...numbers('Layout', [
            'width',
            'minWidth',
            'maxWidth',
            'height',
            'minHeight',
            'maxHeight',
            'zIndex',
        ]),
        trigger: omit('A Button. Any element that opens the popover works.'),
    },
    bind: {
        onOpenChange: (open) => ({ open }),
        onClose: () => ({ open: false }),
    },
    presets: {
        'With actions': { primaryAction: 'Change', secondaryAction: 'Cancel' },
    },
    render: (props) => (
        <Popover
            {...props}
            trigger={
                <Button
                    text="View schedule"
                    buttonType={ButtonType.SECONDARY}
                />
            }
        />
    ),
    code: {
        ...controlledCode('open', 'onOpenChange'),
        imports: ['Button'],
        props: {
            open: 'open',
            onOpenChange: 'setOpen',
            trigger: '<Button text="View schedule" />',
        },
    },
})
