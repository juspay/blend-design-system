import {
    Button,
    ButtonType,
    Modal,
    type ButtonProps,
    type ModalProps,
} from '@juspay/blend-design-system'
import {
    action,
    definePlayground,
    omit,
    showObject,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'

export default definePlayground<ModalProps, object>({
    name: 'Modal',
    component: Modal,
    initial: {
        isOpen: false,
        title: 'Refund ₹4,999.00?',
        subtitle: 'order_81723',
        children: 'The customer receives the money in 5–7 working days.',
        primaryAction: 'Refund',
        secondaryAction: 'Cancel',
    },
    defaults: {
        showCloseButton: true,
        showDivider: true,
        closeOnBackdropClick: true,
        useDrawerOnMobile: true,
        maxWidth: '90vw',
        maxHeight: '90vh',
    },
    controls: {
        ...texts('Content', ['title', 'subtitle']),
        children: text('Content', { isLong: true }),
        primaryAction: action('Content', 'primaryAction'),
        secondaryAction: text('Content', {
            as: (label, emit) => ({
                text: label,
                buttonType: ButtonType.SECONDARY,
                onClick: emit('secondaryAction.onClick'),
            }),
            asCode: (code) =>
                `{\n    text: ${code},\n    buttonType: ButtonType.SECONDARY,\n    onClick: close,\n}`,
            imports: ['ButtonType'],
        }),
        ...toggles('Appearance', [
            'showCloseButton',
            'showDivider',
            'isCustom',
        ]),
        ...toggles('State', ['isOpen']),
        skeleton: showObject('State'),
        ...toggles('Behaviour', ['closeOnBackdropClick', 'useDrawerOnMobile']),
        ...texts('Layout', ['minWidth', 'maxWidth', 'minHeight', 'maxHeight']),
        headerRightSlot: slot('Slots'),
        initialFocusRef: omit(
            'Takes a ref to an element inside the modal, which has no form input.'
        ),
        showHeader: omit(IGNORED),
        showFooter: omit(IGNORED),
        customHeader: omit(IGNORED),
        customFooter: omit(IGNORED),
    },
    bind: { onClose: () => ({ isOpen: false }) },
    presets: { 'No close button': { showCloseButton: false } },
    render: (props, set) => {
        const closeAfter = (
            button?: Omit<ButtonProps, 'buttonGroupPosition'>
        ) =>
            button && {
                ...button,
                onClick: () => {
                    button.onClick?.()
                    set({ isOpen: false })
                },
            }
        return (
            <>
                <Button
                    text="Open modal"
                    onClick={() => set({ isOpen: true })}
                />
                <Modal
                    {...props}
                    primaryAction={closeAfter(props.primaryAction)}
                    secondaryAction={closeAfter(props.secondaryAction)}
                />
            </>
        )
    },
    code: {
        imports: ['Button'],
        setup: ({ value }) =>
            `const [isOpen, setIsOpen] = useState(${value('isOpen') ?? 'false'})\nconst close = () => setIsOpen(false)`,
        props: { isOpen: 'isOpen', onClose: 'close' },
        wrap: (element) =>
            `<>\n    <Button text="Open modal" onClick={() => setIsOpen(true)} />\n${indentLines(element)}\n</>`,
    },
})

function indentLines(code: string) {
    return code
        .split('\n')
        .map((line) => `    ${line}`)
        .join('\n')
}
