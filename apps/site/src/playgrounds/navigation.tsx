import type { ReactElement, ReactNode } from 'react'
import { CreditCard, House, Settings, Users } from 'lucide-react'
import type { DirectoryData, NavbarItem } from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import {
    json,
    options,
    slot,
    withHint,
    type Emit,
} from '../engine/definePlayground'

const ICONS: Record<string, ReactElement> = {
    home: <House size={16} />,
    payments: <CreditCard size={16} />,
    team: <Users size={16} />,
    settings: <Settings size={16} />,
}

export const NAVIGATION: DirectoryData[] = [
    {
        label: 'Workspace',
        items: [
            { id: 'home', label: 'Home', showOnMobile: true },
            {
                id: 'payments',
                label: 'Payments',
                showOnMobile: true,
                items: [
                    { id: 'orders', label: 'Orders' },
                    { id: 'refunds', label: 'Refunds' },
                ],
            },
        ],
    },
    {
        label: 'Account',
        items: [
            { id: 'team', label: 'Team', showOnMobile: true },
            { id: 'settings', label: 'Settings', showOnMobile: true },
        ],
    },
]

const withIcon = (item: NavbarItem): NavbarItem => ({
    ...item,
    leftSlot: ICONS[item.id ?? ''] ?? <CreditCard size={16} />,
})

/** Navigation as JSON. Icons are elements, so the preview adds them. */
export const navigationData = () =>
    json('Data', {
        as: (data: never) =>
            (data as DirectoryData[]).map((section) => ({
                ...section,
                items: section.items?.map(withIcon),
            })),
    })

export const ICON_NOTE =
    '// The preview also gives each item an icon through `leftSlot`.'

const MERCHANTS = [
    { label: 'Acme Store', value: 'acme' },
    { label: 'Acme Travel', value: 'travel' },
]

/** Blend shows some navigation slots only below 1024px. */
export const smallScreenSlot = () =>
    withHint(slot('Slots'), 'Small screens only.')

/** `merchantInfo`: pick which merchant is selected. */
export const merchantInfo = () =>
    options('Content', ['acme', 'travel'], {
        as: (selected, emit: Emit) => ({
            items: MERCHANTS,
            selected,
            onSelect: emit('merchantInfo.onSelect'),
        }),
        asCode: (code) => `{
    items: [
        { label: 'Acme Store', value: 'acme' },
        { label: 'Acme Travel', value: 'travel' },
    ],
    selected: ${code},
    onSelect: () => {},
}`,
    })

/** `secondarySidebar`: pick which tenant is selected. */
export const secondarySidebar = () =>
    options('Content', ['juspay', 'hyper'], {
        as: (selected, emit: Emit) => ({
            items: [
                {
                    label: 'Juspay',
                    value: 'juspay',
                    icon: <CreditCard size={16} />,
                },
                {
                    label: 'Hyper',
                    value: 'hyper',
                    icon: <House size={16} />,
                },
            ],
            selected,
            onSelect: emit('secondarySidebar.onSelect'),
        }),
        asCode: (code) => `{
    items: [
        { label: 'Juspay', value: 'juspay', icon: 'J' },
        { label: 'Hyper', value: 'hyper', icon: 'H' },
    ],
    selected: ${code},
    onSelect: () => {},
}`,
    })

/**
 * Holds a full-page component. The transform makes the frame the containing
 * block for `position: fixed` parts, which would otherwise cover this site.
 */
export const PageFrame = ({
    height,
    children,
}: {
    height: number
    children: ReactNode
}) => (
    <Block
        width="100%"
        height={height}
        position="relative"
        overflow="hidden"
        borderRadius={8}
        transform="translateZ(0)"
    >
        {children}
    </Block>
)

export const PageContent = () => (
    <Block padding={24}>
        <Text variant="body.md">Your page goes here.</Text>
    </Block>
)
