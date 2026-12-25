import type { MouseEvent } from 'react'
import {
    ButtonV2,
    ButtonV2Type,
    ModalV2,
    type ModalV2ButtonAction,
    type ModalV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    omit,
    slot,
    text,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<ModalV2Props>({
    name: 'ModalV2',
    component: ModalV2,
    initial: {
        isOpen: false,
        title: 'Refund ₹4,999.00?',
        subtitle: 'order_81723',
        children: 'The customer receives the money in 5–7 working days.',
        primaryAction: 'Refund',
        secondaryAction: 'Cancel',
    },
    defaults: {
        showHeader: true,
        showFooter: true,
        showCloseButton: true,
        showDivider: true,
        closeOnBackdropClick: true,
        useDrawerOnMobile: true,
    },
    controls: {
        title: text('Content'),
        subtitle: text('Content'),
        children: text('Content', { isLong: true }),
        primaryAction: text('Content', {
            as: (label, emit) => ({
                text: label,
                onClick: emit('primaryAction.onClick'),
            }),
            asCode: (label) => `{ text: ${label}, onClick: close }`,
        }),
        secondaryAction: text('Content', {
            as: (label, emit) => ({
                text: label,
                buttonType: ButtonV2Type.SECONDARY,
                onClick: emit('secondaryAction.onClick'),
            }),
            asCode: (label) =>
                `{\n    text: ${label},\n    buttonType: ButtonV2Type.SECONDARY,\n    onClick: close,\n}`,
            imports: ['ButtonV2Type'],
        }),
        isOpen: toggle('State'),
        skeleton: toggle('State', {
            as: (show) => ({ show, bodySkeletonProps: { show } }),
            asCode: () => '{ show: true, bodySkeletonProps: { show: true } }',
        }),
        showHeader: toggle('Appearance'),
        showFooter: toggle('Appearance'),
        showCloseButton: toggle('Appearance'),
        showDivider: toggle('Appearance'),
        isCustom: toggle('Appearance'),
        closeOnBackdropClick: toggle('Behaviour'),
        useDrawerOnMobile: toggle('Behaviour'),
        dimensions: json('Data'),
        headerSlot: slot('Slots'),
        customHeader: slot('Slots'),
        customFooter: slot('Slots'),
        initialFocusRef: omit(
            'Takes a ref to an element inside the modal, which has no form input.'
        ),
    },
    bind: { onClose: () => ({ isOpen: false }) },
    presets: {
        'No footer': { showFooter: false },
        Wide: { dimensions: { width: '800px' } },
        Loading: { skeleton: true },
    },
    render: (props, set) => {
        const closeAfter = (action?: ModalV2ButtonAction) =>
            action && {
                ...action,
                onClick: (event: MouseEvent<HTMLButtonElement>) => {
                    action.onClick?.(event)
                    set({ isOpen: false })
                },
            }
        return (
            <>
                <ButtonV2
                    text="Open modal"
                    onClick={() => set({ isOpen: true })}
                />
                <ModalV2
                    {...props}
                    primaryAction={closeAfter(props.primaryAction)}
                    secondaryAction={closeAfter(props.secondaryAction)}
                />
            </>
        )
    },
    code: {
        imports: ['ButtonV2'],
        setup: 'const [isOpen, setIsOpen] = useState(false)\nconst close = () => setIsOpen(false)',
        props: { isOpen: 'isOpen', onClose: 'close' },
        wrap: (element) =>
            `<>\n    <ButtonV2 text="Open modal" onClick={() => setIsOpen(true)} />\n${element
                .split('\n')
                .map((line) => `    ${line}`)
                .join('\n')}\n</>`,
    },
})
