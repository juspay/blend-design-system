import {
    ButtonV2,
    ButtonV2Type,
    MenuV2,
    MenuV2Alignment,
    MenuV2ItemActionType,
    MenuV2ItemVariant,
    MenuV2Side,
    type MenuV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    number,
    omit,
    options,
    text,
    toggles,
} from '../../engine/definePlayground'

const items = [
    {
        label: 'Payment link',
        showSeparator: true,
        items: [
            { label: { text: 'Duplicate' }, subLabel: 'Copies every field' },
            {
                label: { text: 'Share' },
                subMenu: [
                    { label: { text: 'Email' } },
                    { label: { text: 'WhatsApp' } },
                ],
            },
            { label: { text: 'Archive' }, disabled: true },
        ],
    },
    {
        items: [
            {
                label: { text: 'Delete' },
                variant: MenuV2ItemVariant.ACTION,
                actionType: MenuV2ItemActionType.DANGER,
            },
        ],
    },
]

const CURRENCIES = [
    {
        items: [
            {
                label: { text: 'Change currency' },
                enableSubMenuSearch: true,
                subMenuSearchPlaceholder: 'Find a currency',
                subMenu: ['INR', 'USD', 'EUR', 'GBP', 'SGD', 'AED'].map(
                    (code) => ({ label: { text: code } })
                ),
            },
        ],
    },
]

export default definePlayground<MenuV2Props>({
    name: 'MenuV2',
    component: MenuV2,
    initial: { items },
    defaults: {
        alignment: MenuV2Alignment.CENTER,
        side: MenuV2Side.BOTTOM,
        sideOffset: 8,
        alignOffset: 0,
        closeOnSelect: true,
    },
    controls: {
        searchPlaceholder: text('Content'),
        side: options('Layout', { MenuV2Side }),
        alignment: options('Layout', { MenuV2Alignment }),
        sideOffset: number('Layout'),
        alignOffset: number('Layout'),
        ...toggles('Behaviour', [
            'enableSearch',
            'closeOnSelect',
            'asModal',
            'enableVirtualScrolling',
        ]),
        items: json('Data', {
            enums: {
                variant: { MenuV2ItemVariant },
                actionType: { MenuV2ItemActionType },
            },
        }),
        dimensions: json('Data'),
        virtualScrolling: json('Data'),
        trigger: omit('A ButtonV2. Any element that opens the menu works.'),
        open: omit(
            'Controls the menu from outside. Left unset so that clicking opens it.'
        ),
        selectionStyle: omit('Only applies to items with `selected` set.'),
        selectionMode: omit('Only applies to items with `selected` set.'),
        searchSortFn: omit('Takes a function that orders search results.'),
        collisionBoundaryRef: omit('Takes an element to keep the menu inside.'),
        triggerProps: omit('Adds attributes to the trigger button.'),
    },
    events: ['onOpenChange', 'onEnter'],
    presets: {
        'Submenu search': { items: CURRENCIES },
        Searchable: { enableSearch: true, searchPlaceholder: 'Find an action' },
    },
    render: (props) => (
        <MenuV2
            {...props}
            trigger={
                <ButtonV2 text="Actions" buttonType={ButtonV2Type.SECONDARY} />
            }
        />
    ),
    code: {
        imports: ['ButtonV2'],
        props: { trigger: '<ButtonV2 text="Actions" />' },
    },
})
