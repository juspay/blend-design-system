import {
    TabsV2,
    TabsV2Content,
    TabsV2List,
    TabsV2Size,
    TabsV2Trigger,
    TabsV2Variant,
    type TabsV2Props,
    type TabsV2TriggerProps,
} from '@juspay/blend-design-system'
import Block from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../../packages/blend/lib/components/Text/Text'
import {
    controlledCode,
    definePlayground,
    number,
    omit,
    options,
    text,
    toggle,
    toggles,
    withHint,
} from '../../engine/definePlayground'

const TABS = [
    { value: 'payments', label: 'Payments', content: '1,284 payments today' },
    { value: 'refunds', label: 'Refunds', content: '12 refunds today' },
    { value: 'disputes', label: 'Disputes', content: '3 disputes open' },
]

/** The root's props, plus one from its last trigger. */
type Props = TabsV2Props & Pick<TabsV2TriggerProps, 'closable' | 'onClose'>

const ROOT_PROPS = [
    'variant',
    'size',
    'expanded',
    'fitContent',
    'disabled',
    'showSkeleton',
    'skeletonVariant',
    'stickyHeader',
    'offsetTop',
    'activationMode',
    'orientation',
    'value',
    'onValueChange',
]

const LAST = TABS.length - 1

export default definePlayground<Props>({
    name: 'TabsV2',
    component: TabsV2,
    initial: { value: 'payments' },
    defaults: {
        variant: TabsV2Variant.UNDERLINE,
        size: TabsV2Size.MD,
        skeletonVariant: 'pulse',
        orientation: 'horizontal',
        activationMode: 'automatic',
    },
    controls: {
        variant: options('Appearance', { TabsV2Variant }),
        size: options('Appearance', { TabsV2Size }),
        ...toggles('Layout', ['expanded', 'fitContent']),
        value: text('State'),
        ...toggles('State', ['disabled', 'showSkeleton']),
        skeletonVariant: options('State', ['pulse', 'wave', 'shimmer']),
        ...toggles('Behaviour', ['stickyHeader']),
        closable: withHint(toggle('Behaviour'), 'On the last tab.'),
        offsetTop: number('Behaviour', { min: 0 }),
        activationMode: options('Behaviour', ['automatic', 'manual']),
        orientation: options('Behaviour', ['horizontal', 'vertical']),
        defaultValue: omit('The uncontrolled version of value.'),
        asChild: omit('Merges the root into your own element.'),
    },
    bind: { onValueChange: (value) => ({ value }) },
    events: ['onClose'],
    presets: {
        Closable: { closable: true },
        Pills: { variant: TabsV2Variant.PILLS },
        Boxed: { variant: TabsV2Variant.BOXED, expanded: true },
    },
    previewWidth: '480px',
    render: ({ closable, onClose, ...props }) => (
        <TabsV2 {...props}>
            <TabsV2List>
                {TABS.map(({ value, label }, index) => (
                    <TabsV2Trigger
                        key={value}
                        value={value}
                        closable={closable && index === LAST}
                        onClose={onClose}
                    >
                        {label}
                    </TabsV2Trigger>
                ))}
            </TabsV2List>
            {TABS.map(({ value, content }) => (
                <TabsV2Content key={value} value={value}>
                    <Block paddingY={16}>
                        <Text variant="body.md">{content}</Text>
                    </Block>
                </TabsV2Content>
            ))}
        </TabsV2>
    ),
    code: {
        ...controlledCode('value', 'onValueChange'),
        imports: ['TabsV2', 'TabsV2Content', 'TabsV2List', 'TabsV2Trigger'],
        render: ({ tag, value: read }) => {
            const triggers = TABS.map(({ value, label }, index) => {
                const close =
                    read('closable') && index === LAST
                        ? ' closable onClose={() => {}}'
                        : ''
                return `    <TabsV2Trigger value="${value}"${close}>${label}</TabsV2Trigger>`
            }).join('\n')
            const panels = TABS.map(
                ({ value, content }) =>
                    `<TabsV2Content value="${value}">${content}</TabsV2Content>`
            ).join('\n')
            return tag(
                'TabsV2',
                ROOT_PROPS,
                `<TabsV2List>\n${triggers}\n</TabsV2List>\n${panels}`
            )
        },
    },
})
