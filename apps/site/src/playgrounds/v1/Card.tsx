import {
    Card,
    CardAlignment,
    CardVariant,
    type AlignedCardProps,
    type CardProps,
    type DefaultCardProps,
} from '@juspay/blend-design-system'
import {
    action,
    definePlayground,
    options,
    slot,
    text,
    texts,
    toggle,
    withHint,
} from '../../engine/definePlayground'

/** Every variant's props at once. The preview passes each what it takes. */
type Props = Pick<
    CardProps,
    'maxWidth' | 'maxHeight' | 'minHeight' | 'skeleton'
> &
    Omit<DefaultCardProps, 'variant'> &
    Omit<AlignedCardProps, 'variant' | 'alignment'> & {
        variant?: CardVariant
        alignment?: CardAlignment
        children?: string
    }

const SHARED_PROPS = [
    'variant',
    'maxWidth',
    'maxHeight',
    'minHeight',
    'skeleton',
]

const CONTENT_PROPS = [
    'headerTitle',
    'headerTag',
    'headerSlot2',
    'subHeader',
    'bodySlot1',
    'bodyTitle',
    'content',
    'actionButton',
]

const DEFAULT_ONLY = 'Default variant only.'
const ALIGNED_ONLY = 'Aligned variant only.'

export default definePlayground<Props>({
    name: 'Card',
    component: Card,
    initial: {
        headerTitle: 'Smart retries',
        subHeader: 'Recover failed payments',
        bodyTitle: 'How it works',
        content: 'Retry soft declines on a second gateway automatically.',
        actionButton: 'Turn on',
        children: 'Anything you like.',
        maxWidth: '360px',
        alignment: CardAlignment.VERTICAL,
    },
    defaults: { variant: CardVariant.DEFAULT },
    controls: {
        ...texts('Content', [
            'headerTitle',
            'subHeader',
            'bodyTitle',
            'content',
        ]),
        children: withHint(text('Content'), 'Custom variant only.'),
        actionButton: action('Content', 'actionButton'),
        variant: options('Appearance', { CardVariant }),
        skeleton: toggle('State', {
            as: (show) => ({ show, variant: 'pulse' as const }),
            asCode: (code) => `{ show: ${code}, variant: 'pulse' }`,
        }),
        alignment: withHint(options('Layout', { CardAlignment }), ALIGNED_ONLY),
        centerAlign: withHint(toggle('Layout'), ALIGNED_ONLY),
        ...texts('Layout', ['maxWidth', 'minHeight', 'maxHeight']),
        cardSlot: withHint(slot('Slots'), ALIGNED_ONLY),
        headerSlot1: withHint(slot('Slots'), DEFAULT_ONLY),
        headerTag: slot('Slots'),
        headerSlot2: slot('Slots'),
        bodySlot1: slot('Slots'),
        bodySlot2: withHint(slot('Slots'), DEFAULT_ONLY),
    },
    presets: {
        Horizontal: {
            variant: CardVariant.ALIGNED,
            alignment: CardAlignment.HORIZONTAL,
            cardSlot: 'icon',
        },
        Custom: { variant: CardVariant.CUSTOM },
    },
    previewWidth: '360px',
    render: ({ alignment = CardAlignment.VERTICAL, children, ...props }) =>
        props.variant === CardVariant.CUSTOM ? (
            <Card
                variant={CardVariant.CUSTOM}
                maxWidth={props.maxWidth}
                maxHeight={props.maxHeight}
                minHeight={props.minHeight}
                skeleton={props.skeleton}
            >
                {children}
            </Card>
        ) : props.variant === CardVariant.ALIGNED ? (
            <Card
                {...props}
                variant={CardVariant.ALIGNED}
                alignment={alignment}
            />
        ) : (
            <Card {...props} variant={CardVariant.DEFAULT} />
        ),
    code: {
        render: ({ tag, value }) => {
            const variant = value('variant')
            if (variant === 'CardVariant.CUSTOM') {
                return tag(
                    'Card',
                    SHARED_PROPS,
                    `{${value('children') ?? 'null'}}`
                )
            }
            if (variant === 'CardVariant.ALIGNED') {
                return tag('Card', [
                    ...SHARED_PROPS,
                    ...CONTENT_PROPS,
                    'alignment',
                    'centerAlign',
                    'cardSlot',
                ])
            }
            return tag('Card', [
                ...SHARED_PROPS,
                ...CONTENT_PROPS,
                'headerSlot1',
                'bodySlot2',
            ])
        },
        imports: ['Card'],
    },
})
