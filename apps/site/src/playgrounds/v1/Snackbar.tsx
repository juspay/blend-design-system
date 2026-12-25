import {
    addSnackbar,
    Button,
    Snackbar,
    SnackbarPosition,
    SnackbarVariant,
    type AddToastOptions,
    type SnackbarProps,
} from '@juspay/blend-design-system'
import {
    action,
    definePlayground,
    number,
    options,
    texts,
    toggles,
} from '../../engine/definePlayground'

const TOAST_PROPS = [
    'header',
    'description',
    'variant',
    'actionButton',
    'duration',
    'wrap',
] as const

export default definePlayground<SnackbarProps & AddToastOptions>({
    name: 'Snackbar',
    component: Snackbar,
    initial: {
        header: 'Refund issued',
        description: '₹4,999.00 will arrive in 5–7 days.',
        variant: SnackbarVariant.SUCCESS,
    },
    defaults: { position: SnackbarPosition.BOTTOM_RIGHT, duration: 4000 },
    controls: {
        ...texts('Content', ['header', 'description']),
        actionButton: action('Content', 'actionButton', 'label'),
        variant: options('Appearance', { SnackbarVariant }),
        ...toggles('Appearance', ['wrap']),
        duration: number('Behaviour', { min: 1, step: 1000 }),
        ...toggles('Behaviour', ['dismissOnClickAway']),
        position: options('Layout', { SnackbarPosition }),
    },
    events: ['onClose'],
    presets: {
        Error: {
            header: 'Refund failed',
            description: 'The bank did not respond.',
            variant: SnackbarVariant.ERROR,
            actionButton: 'Try again',
        },
    },
    render: ({ position, dismissOnClickAway, ...toast }) => (
        <>
            <Snackbar
                position={position}
                dismissOnClickAway={dismissOnClickAway}
            />
            <Button text="Show snackbar" onClick={() => addSnackbar(toast)} />
        </>
    ),
    code: {
        imports: ['addSnackbar', 'Button', 'Snackbar'],
        setup: ({ value }) => {
            const lines = TOAST_PROPS.flatMap((prop) => {
                const source = value(prop)
                return source === undefined
                    ? []
                    : [`        ${prop}: ${source},`]
            })
            return `const showSnackbar = () =>
    addSnackbar({
${lines.join('\n')}
    })`
        },
        render: ({ tag }) => `<>
    {/* Mount once, near the root of your app. */}
    ${tag('Snackbar', ['position', 'dismissOnClickAway'])}
    <Button text="Show snackbar" onClick={showSnackbar} />
</>`,
    },
})
