import type { ComponentProps } from 'react'
import {
    ButtonV2,
    ButtonV2Type,
    DrawerV2,
    DrawerV2Body,
    DrawerV2Close,
    DrawerV2Content,
    DrawerV2Description,
    DrawerV2Footer,
    DrawerV2Header,
    DrawerV2Overlay,
    DrawerV2Portal,
    DrawerV2Title,
    DrawerV2Trigger,
    DrawerV2Variant,
    type DrawerV2ContentProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    number,
    omit,
    options,
    toggles,
    withHint,
} from '../../engine/definePlayground'

/** The root's props, plus the one `DrawerV2Content` adds. */
type Props = Omit<ComponentProps<typeof DrawerV2>, 'fadeFromIndex'> &
    Pick<DrawerV2ContentProps, 'showHandle'> & { fadeFromIndex?: never }

const SNAP_POINTS = 'Only applies to a drawer with snap points.'
const SCALED_BACKGROUND = 'Only applies with shouldScaleBackground.'

const ROOT_PROPS = [
    'variant',
    'direction',
    'dismissible',
    'modal',
    'handleOnly',
    'repositionInputs',
    'closeThreshold',
    'snapPoints',
    'open',
    'onOpenChange',
]

const CONTENT = `<DrawerV2Header>
    <DrawerV2Title>order_81723</DrawerV2Title>
    <DrawerV2Description>Paid with UPI</DrawerV2Description>
</DrawerV2Header>
<DrawerV2Body>₹4,999.00 captured today.</DrawerV2Body>
<DrawerV2Footer>
    <DrawerV2Close asChild>
        <ButtonV2 text="Close" buttonType={ButtonV2Type.SECONDARY} />
    </DrawerV2Close>
</DrawerV2Footer>`

const indentLines = (code: string) =>
    code
        .split('\n')
        .map((line) => `    ${line}`)
        .join('\n')

export default definePlayground<Props>({
    name: 'DrawerV2',
    component: DrawerV2,
    initial: {
        open: false,
        direction: 'right',
        variant: DrawerV2Variant.STYLED,
    },
    defaults: {
        showHandle: true,
        dismissible: true,
        modal: true,
        repositionInputs: true,
        closeThreshold: 0.25,
    },
    controls: {
        variant: options('Appearance', { DrawerV2Variant }),
        ...toggles('Appearance', ['showHandle']),
        direction: options('Layout', ['top', 'right', 'bottom', 'left']),
        ...toggles('State', ['open']),
        ...toggles('Behaviour', [
            'dismissible',
            'modal',
            'handleOnly',
            'repositionInputs',
        ]),
        closeThreshold: number('Behaviour', { min: 0, max: 1, step: 0.05 }),
        children: omit('The trigger, overlay and content parts.'),
        defaultOpen: omit('The uncontrolled version of open.'),
        container: omit('Takes an element to render the drawer into.'),
        nested: omit('Set by DrawerV2NestedRoot.'),
        fixed: omit('Only matters when the drawer holds a text input.'),
        autoFocus: omit('Only takes effect when the drawer opens.'),
        snapPoints: withHint(json('Data'), 'Top and bottom drawers only.'),
        activeSnapPoint: omit(SNAP_POINTS),
        setActiveSnapPoint: omit(SNAP_POINTS),
        fadeFromIndex: omit(SNAP_POINTS),
        snapToSequentialPoint: omit(SNAP_POINTS),
        shouldScaleBackground: omit(
            'Shrinks the page behind the drawer, which needs a marked wrapper.'
        ),
        setBackgroundColorOnScale: omit(SCALED_BACKGROUND),
        noBodyStyles: omit('Stops the drawer from styling the page body.'),
        scrollLockTimeout: omit(
            'How long after a scroll before dragging works.'
        ),
        disablePreventScroll: omit('Lets the page scroll behind the drawer.'),
        preventScrollRestoration: omit('Affects iOS Safari only.'),
    },
    bind: { onOpenChange: (open) => ({ open }) },
    events: ['onClose', 'onAnimationEnd', 'onRelease'],
    presets: {
        'Snap points': { direction: 'bottom', snapPoints: [0.5, 1] },
        'Bottom sheet': { direction: 'bottom' },
        Headless: { variant: DrawerV2Variant.HEADLESS },
    },
    render: ({ showHandle, ...props }) => (
        <DrawerV2 {...props}>
            <DrawerV2Trigger asChild>
                <ButtonV2 text="View order" />
            </DrawerV2Trigger>
            <DrawerV2Portal>
                <DrawerV2Overlay />
                <DrawerV2Content showHandle={showHandle}>
                    <DrawerV2Header>
                        <DrawerV2Title>order_81723</DrawerV2Title>
                        <DrawerV2Description>Paid with UPI</DrawerV2Description>
                    </DrawerV2Header>
                    <DrawerV2Body>₹4,999.00 captured today.</DrawerV2Body>
                    <DrawerV2Footer>
                        <DrawerV2Close asChild>
                            <ButtonV2
                                text="Close"
                                buttonType={ButtonV2Type.SECONDARY}
                            />
                        </DrawerV2Close>
                    </DrawerV2Footer>
                </DrawerV2Content>
            </DrawerV2Portal>
        </DrawerV2>
    ),
    code: {
        imports: [
            'ButtonV2',
            'ButtonV2Type',
            'DrawerV2',
            'DrawerV2Body',
            'DrawerV2Close',
            'DrawerV2Content',
            'DrawerV2Description',
            'DrawerV2Footer',
            'DrawerV2Header',
            'DrawerV2Overlay',
            'DrawerV2Portal',
            'DrawerV2Title',
            'DrawerV2Trigger',
        ],
        setup: ({ value }) =>
            `const [open, setOpen] = useState(${value('open') ?? 'false'})`,
        props: { open: 'open', onOpenChange: 'setOpen' },
        render: ({ tag }) =>
            tag(
                'DrawerV2',
                ROOT_PROPS,
                `<DrawerV2Trigger asChild>
    <ButtonV2 text="View order" />
</DrawerV2Trigger>
<DrawerV2Portal>
    <DrawerV2Overlay />
${indentLines(tag('DrawerV2Content', ['showHandle'], CONTENT))}
</DrawerV2Portal>`
            ),
    },
})
