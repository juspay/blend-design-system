import {
    AlertV2,
    AlertV2ActionPosition,
    AlertV2SubType,
    AlertV2Type,
    type AlertV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    options,
    slotObject,
    texts,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<AlertV2Props>({
    name: 'AlertV2',
    component: AlertV2,
    initial: {
        type: AlertV2Type.WARNING,
        heading: 'Your API key expires in 3 days',
        description: 'Rotate it now to avoid failed payments.',
    },
    defaults: { subType: AlertV2SubType.SUBTLE, closeButton: true },
    controls: {
        ...texts('Content', ['heading', 'description']),
        actions: options(
            'Content',
            { AlertV2ActionPosition },
            {
                as: (position, emit) => ({
                    position,
                    primaryAction: {
                        text: 'Rotate key',
                        onClick: emit('actions.primaryAction.onClick'),
                    },
                    secondaryAction: {
                        text: 'Later',
                        onClick: emit('actions.secondaryAction.onClick'),
                    },
                }),
                asCode: (code) => `{
    position: ${code},
    primaryAction: { text: 'Rotate key', onClick: () => {} },
    secondaryAction: { text: 'Later', onClick: () => {} },
}`,
            }
        ),
        type: options('Appearance', { AlertV2Type }),
        subType: options('Appearance', { AlertV2SubType }),
        closeButton: toggle('Behaviour', {
            as: (show, emit) => ({
                show,
                onClick: emit('closeButton.onClick'),
            }),
            asCode: (code) => `{ show: ${code}, onClick: () => {} }`,
        }),
        ...texts('Layout', ['width', 'minWidth', 'maxWidth']),
        slot: slotObject('Slots'),
    },
    presets: {
        'With actions': { actions: AlertV2ActionPosition.RIGHT },
        'No close button': { closeButton: false },
    },
    previewWidth: '520px',
})
