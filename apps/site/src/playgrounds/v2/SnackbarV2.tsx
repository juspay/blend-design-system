import {
    addSnackbarV2,
    ButtonV2,
    SnackbarV2,
    SnackbarV2Position,
    SnackbarV2Variant,
    type SnackbarV2Props,
    type SnackbarV2ToastOptions,
} from '@juspay/blend-design-system'
import {
    action,
    definePlayground,
    number,
    omit,
    options,
    slot,
    texts,
    toggle,
} from '../../engine/definePlayground'

const TOAST_PROPS = [
    'header',
    'description',
    'variant',
    'actionButton',
    'duration',
    'slot',
    'width',
    'minWidth',
] as const

const HOST_PROPS = [
    'position',
    'dismissOnClickAway',
    'visibleToasts',
    'containerAriaLabel',
    'maxWidth',
] as const

export default definePlayground<SnackbarV2Props & SnackbarV2ToastOptions>({
    name: 'SnackbarV2',
    component: SnackbarV2,
    initial: {
        header: 'Refund issued',
        description: '₹4,999.00 will arrive in 5–7 days.',
        variant: SnackbarV2Variant.SUCCESS,
    },
    defaults: {
        position: SnackbarV2Position.BOTTOM_RIGHT,
        duration: 4000,
        visibleToasts: 3,
    },
    controls: {
        ...texts('Content', ['header', 'description', 'containerAriaLabel']),
        actionButton: action('Content', 'actionButton', 'label'),
        variant: options('Appearance', { SnackbarV2Variant }),
        duration: number('Behaviour', { min: 1, step: 1000 }),
        visibleToasts: number('Behaviour', { min: 1 }),
        dismissOnClickAway: toggle('Behaviour'),
        position: options('Layout', { SnackbarV2Position }),
        ...texts('Layout', ['width', 'minWidth', 'maxWidth']),
        slot: slot('Slots'),
        hotkey: omit(
            'The keys that move focus to the toasts. Alt+T unless you change it.'
        ),
    },
    events: ['onClose'],
    presets: {
        Error: {
            header: 'Refund failed',
            description: 'The bank did not respond.',
            variant: SnackbarV2Variant.ERROR,
            actionButton: 'Try again',
        },
    },
    render: ({
        position,
        dismissOnClickAway,
        visibleToasts,
        containerAriaLabel,
        maxWidth,
        ...toast
    }) => (
        <>
            <SnackbarV2
                position={position}
                dismissOnClickAway={dismissOnClickAway}
                visibleToasts={visibleToasts}
                containerAriaLabel={containerAriaLabel}
                maxWidth={maxWidth}
            />
            <ButtonV2
                text="Show snackbar"
                onClick={() => addSnackbarV2(toast)}
            />
        </>
    ),
    code: {
        imports: ['addSnackbarV2', 'ButtonV2', 'SnackbarV2'],
        setup: ({ value }) => {
            const lines = TOAST_PROPS.flatMap((prop) => {
                const source = value(prop)
                return source === undefined
                    ? []
                    : [`        ${prop}: ${source},`]
            })
            return `const showSnackbar = () =>
    addSnackbarV2({
${value('header') === undefined ? "        header: '',\n" : ''}${lines.join('\n')}
    })`
        },
        render: ({ tag }) => `<>
    {/* Mount once, near the root of your app. */}
${tag('SnackbarV2', HOST_PROPS)
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n')}
    <ButtonV2 text="Show snackbar" onClick={showSnackbar} />
</>`,
    },
})
