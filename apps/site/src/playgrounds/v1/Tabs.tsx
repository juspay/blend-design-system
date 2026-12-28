import {
    Tabs,
    TabsSize,
    TabsVariant,
    type TabsProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    number,
    omit,
    options,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<TabsProps>({
    name: 'Tabs',
    component: Tabs,
    initial: {
        value: 'payments',
        items: [
            {
                value: 'payments',
                label: 'Payments',
                content: '1,284 payments today',
            },
            {
                value: 'refunds',
                label: 'Refunds',
                content: '12 refunds today',
            },
            {
                value: 'disputes',
                label: 'Disputes',
                content: '3 disputes open',
            },
        ],
    },
    defaults: {
        variant: TabsVariant.UNDERLINE,
        size: TabsSize.MD,
        skeletonVariant: 'pulse',
        orientation: 'horizontal',
        activationMode: 'automatic',
    },
    controls: {
        ...texts('Content', ['dropdownTooltip', 'addButtonTooltip']),
        variant: options('Appearance', { TabsVariant }),
        size: options('Appearance', { TabsSize }),
        value: text('State'),
        ...toggles('State', ['disable', 'showSkeleton']),
        skeletonVariant: options('State', ['pulse', 'wave', 'shimmer']),
        ...toggles('Behaviour', [
            'showDropdown',
            'showAddButton',
            'stickyHeader',
        ]),
        offsetTop: number('Behaviour', { min: 0 }),
        activationMode: options('Behaviour', ['automatic', 'manual']),
        orientation: options('Behaviour', ['horizontal', 'vertical']),
        ...toggles('Layout', ['expanded', 'fitContent']),
        items: json('Data'),
        defaultValue: omit('The uncontrolled version of value.'),
        asChild: omit('Merges the root into your own element.'),
    },
    bind: { onValueChange: (value) => ({ value }) },
    events: ['onTabAdd', 'onTabClose'],
    presets: {
        Closable: {
            items: [
                {
                    value: 'payments',
                    label: 'Payments',
                    content: '1,284 today',
                },
                {
                    value: 'refunds',
                    label: 'Refunds',
                    content: '12 today',
                    newItem: true,
                },
            ],
        },
        Pills: { variant: TabsVariant.PILLS },
        Boxed: { variant: TabsVariant.BOXED, expanded: true },
        'Add and find': { showAddButton: true, showDropdown: true },
    },
    previewWidth: '480px',
    code: controlledCode('value', 'onValueChange'),
})
