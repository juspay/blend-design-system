import {
    Button,
    ButtonType,
    Drawer,
    DrawerBody,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerOverlay,
    DrawerPortal,
    DrawerTitle,
    DrawerTrigger,
    type DrawerContentProps,
    type DrawerProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    omit,
    options,
    slot,
    toggles,
    withHint,
} from '../../engine/definePlayground'

/** The root's props, plus the one `DrawerContent` adds. */
type Props = DrawerProps & Pick<DrawerContentProps, 'fullScreen'>

const SNAP_POINTS = 'Only applies to a drawer with snap points.'

const ROOT_PROPS = [
    'direction',
    'modal',
    'dismissible',
    'showHandle',
    'disableDrag',
    'handle',
    'mobileOffset',
    'snapPoints',
    'open',
    'onOpenChange',
]

const CONTENT = `<DrawerHeader>
    <DrawerTitle>order_81723</DrawerTitle>
    <DrawerDescription>Paid with UPI</DrawerDescription>
</DrawerHeader>
<DrawerBody>₹4,999.00 captured today.</DrawerBody>
<DrawerFooter>
    <DrawerClose asChild>
        <Button text="Close" buttonType={ButtonType.SECONDARY} />
    </DrawerClose>
</DrawerFooter>`

const indentLines = (code: string) =>
    code
        .split('\n')
        .map((line) => `    ${line}`)
        .join('\n')

export default definePlayground<Props, object>({
    name: 'Drawer',
    component: Drawer,
    initial: { open: false, direction: 'right' },
    defaults: { modal: true, dismissible: true, showHandle: true },
    controls: {
        direction: options('Layout', ['top', 'right', 'bottom', 'left']),
        ...toggles('Layout', ['fullScreen']),
        ...toggles('Appearance', ['showHandle']),
        ...toggles('State', ['open']),
        ...toggles('Behaviour', ['modal', 'dismissible', 'disableDrag']),
        handle: slot('Slots'),
        mobileOffset: json('Data'),
        children: omit('The trigger, overlay and content parts.'),
        nested: omit('For a drawer opened from inside another.'),
        snapPoints: withHint(json('Data'), 'Top and bottom drawers only.'),
        activeSnapPoint: omit(SNAP_POINTS),
        fadeFromIndex: omit(SNAP_POINTS),
        snapToSequentialPoint: omit(SNAP_POINTS),
    },
    bind: { onOpenChange: (open) => ({ open }) },
    presets: {
        'Snap points': { direction: 'bottom', snapPoints: [0.5, 1] },
        'Bottom sheet': { direction: 'bottom' },
    },
    render: ({ fullScreen, ...props }) => (
        <Drawer {...props}>
            <DrawerTrigger>
                <Button text="View order" />
            </DrawerTrigger>
            <DrawerPortal>
                <DrawerOverlay />
                <DrawerContent fullScreen={fullScreen}>
                    <DrawerHeader>
                        <DrawerTitle>order_81723</DrawerTitle>
                        <DrawerDescription>Paid with UPI</DrawerDescription>
                    </DrawerHeader>
                    <DrawerBody>₹4,999.00 captured today.</DrawerBody>
                    <DrawerFooter>
                        <DrawerClose asChild>
                            <Button
                                text="Close"
                                buttonType={ButtonType.SECONDARY}
                            />
                        </DrawerClose>
                    </DrawerFooter>
                </DrawerContent>
            </DrawerPortal>
        </Drawer>
    ),
    code: {
        imports: [
            'Button',
            'ButtonType',
            'Drawer',
            'DrawerBody',
            'DrawerClose',
            'DrawerContent',
            'DrawerDescription',
            'DrawerFooter',
            'DrawerHeader',
            'DrawerOverlay',
            'DrawerPortal',
            'DrawerTitle',
            'DrawerTrigger',
        ],
        setup: ({ value }) =>
            `const [open, setOpen] = useState(${value('open') ?? 'false'})`,
        props: { open: 'open', onOpenChange: 'setOpen' },
        render: ({ tag }) =>
            tag(
                'Drawer',
                ROOT_PROPS,
                `<DrawerTrigger>
    <Button text="View order" />
</DrawerTrigger>
<DrawerPortal>
    <DrawerOverlay />
${indentLines(tag('DrawerContent', ['fullScreen'], CONTENT))}
</DrawerPortal>`
            ),
    },
})
