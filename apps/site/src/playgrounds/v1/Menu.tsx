import type { ButtonHTMLAttributes } from 'react'
import {
    Button,
    ButtonType,
    Menu,
    MenuAlignment,
    MenuItemActionType,
    MenuItemVariant,
    MenuSide,
    type MenuProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    number,
    numbers,
    omit,
    options,
    showObject,
    text,
    toggles,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'

const items = [
    {
        label: 'Payment link',
        showSeparator: true,
        items: [
            { label: 'Duplicate', subLabel: 'Copies every field' },
            {
                label: 'Share',
                subMenu: [{ label: 'Email' }, { label: 'WhatsApp' }],
            },
            { label: 'Archive', disabled: true },
        ],
    },
    {
        items: [
            {
                label: 'Delete',
                variant: MenuItemVariant.ACTION,
                actionType: MenuItemActionType.DANGER,
            },
        ],
    },
]

const CURRENCIES = [
    {
        items: [
            {
                label: 'Change currency',
                enableSubMenuSearch: true,
                subMenuSearchPlaceholder: 'Find a currency',
                subMenu: ['INR', 'USD', 'EUR', 'GBP', 'SGD', 'AED'].map(
                    (label) => ({ label })
                ),
            },
        ],
    },
]

const VIRTUAL = 'Only applies with enableVirtualScrolling.'

export default definePlayground<
    MenuProps,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'Menu',
    component: Menu,
    initial: { items },
    defaults: {
        alignment: MenuAlignment.CENTER,
        side: MenuSide.BOTTOM,
        sideOffset: 8,
        closeOnSelect: true,
    },
    controls: {
        searchPlaceholder: text('Content'),
        skeleton: showObject('State'),
        ...toggles('Behaviour', [
            'enableSearch',
            'closeOnSelect',
            'asModal',
            'enableVirtualScrolling',
        ]),
        side: options('Layout', { MenuSide }),
        alignment: options('Layout', { MenuAlignment }),
        sideOffset: number('Layout'),
        alignOffset: number('Layout'),
        ...numbers('Layout', ['minWidth', 'maxWidth', 'maxHeight']),
        items: json('Data', {
            enums: {
                variant: { MenuItemVariant },
                actionType: { MenuItemActionType },
            },
        }),
        trigger: omit('A Button. Any element that opens the menu works.'),
        open: omit(
            'Controls the menu from outside. Left unset so that clicking opens it.'
        ),
        selectionStyle: omit('Only applies to items with `selected` set.'),
        selectionMode: omit('Only applies to items with `selected` set.'),
        searchSortFn: omit('Takes a function that orders search results.'),
        collisonBoundaryRef: omit('Takes an element to keep the menu inside.'),
        virtualItemHeight: omit(VIRTUAL),
        virtualOverscan: omit(VIRTUAL),
        virtualScrollThreshold: omit(VIRTUAL),
        minHeight: omit(IGNORED),
    },
    events: ['onOpenChange', 'onEnter'],
    presets: {
        'Submenu search': { items: CURRENCIES },
        Searchable: { enableSearch: true, searchPlaceholder: 'Find an action' },
    },
    render: (props) => (
        <Menu
            {...props}
            trigger={
                <Button text="Actions" buttonType={ButtonType.SECONDARY} />
            }
        />
    ),
    code: {
        imports: ['Button'],
        props: { trigger: '<Button text="Actions" />' },
    },
})
