import {
    Alert,
    AlertActionPlacement,
    AlertStyle,
    AlertVariant,
    type AlertProps,
} from '@juspay/blend-design-system'
import {
    action,
    definePlayground,
    options,
    slot,
    texts,
} from '../../engine/definePlayground'

export default definePlayground<AlertProps, object>({
    name: 'Alert',
    component: Alert,
    initial: {
        variant: AlertVariant.WARNING,
        heading: 'Your API key expires in 3 days',
        description: 'Rotate it now to avoid failed payments.',
    },
    defaults: {
        style: AlertStyle.SUBTLE,
        actionPlacement: AlertActionPlacement.RIGHT,
    },
    controls: {
        ...texts('Content', ['heading', 'description']),
        primaryAction: action('Content', 'primaryAction', 'label'),
        secondaryAction: action('Content', 'secondaryAction', 'label'),
        variant: options('Appearance', { AlertVariant }),
        style: options('Appearance', { AlertStyle }),
        actionPlacement: options('Layout', { AlertActionPlacement }),
        ...texts('Layout', ['width', 'minWidth', 'maxWidth']),
        icon: slot('Slots'),
    },
    events: ['onClose'],
    presets: {
        'With actions': {
            primaryAction: 'Rotate key',
            secondaryAction: 'Later',
        },
    },
    previewWidth: '520px',
})
