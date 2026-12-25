import {
    Badge,
    BadgeColor,
    BadgeSize,
    type BadgeProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    number,
    options,
    slot,
    text,
    toggle,
    toggles,
    withHint,
} from '../../engine/definePlayground'

/** Both forms at once: alone, or placed on another element. */
type Props = Omit<Extract<BadgeProps, { position?: unknown }>, 'children'> & {
    children?: Extract<BadgeProps, { position?: unknown }>['children']
}

const STANDALONE_PROPS = [
    'text',
    'count',
    'size',
    'color',
    'showBadge',
    'maxCount',
    'showZero',
]

const NEEDS_CHILDREN = 'Needs children.'

export default definePlayground<Props>({
    name: 'Badge',
    component: Badge,
    initial: { count: 12 },
    defaults: {
        size: BadgeSize.MD,
        color: BadgeColor.ALERT,
        maxCount: 99,
        showBadge: true,
    },
    controls: {
        text: text('Content'),
        count: number('Content', { min: 0 }),
        size: options('Appearance', { BadgeSize }),
        color: options('Appearance', { BadgeColor }),
        ...toggles('State', ['showBadge']),
        maxCount: number('Behaviour', { min: 1 }),
        ...toggles('Behaviour', ['showZero']),
        position: withHint(
            options('Layout', [
                'top-right',
                'top-left',
                'bottom-right',
                'bottom-left',
            ]),
            NEEDS_CHILDREN
        ),
        isCircular: withHint(toggle('Layout'), NEEDS_CHILDREN),
        children: slot('Slots'),
        offset: json('Data'),
    },
    presets: {
        'On an avatar': {
            children: 'avatar',
            count: 3,
            position: 'top-right',
        },
        Text: { count: undefined, text: 'New', color: BadgeColor.PRIMARY },
    },
    code: {
        imports: ['Badge'],
        render: ({ tag, value }) => {
            const children = value('children')
            return children
                ? tag('Badge', undefined, children)
                : tag('Badge', STANDALONE_PROPS)
        },
    },
})
