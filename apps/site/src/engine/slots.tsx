import type { ReactNode } from 'react'
import { CreditCard } from 'lucide-react'
import {
    AvatarV2,
    AvatarV2Size,
    Badge,
    TagV2,
    TagV2Size,
} from '@juspay/blend-design-system'

type SlotPreset = {
    label: string
    node: ReactNode
    code: string
    imports: { blend?: string[]; icons?: string[] }
}

/** What a ReactNode prop can be filled with from the controls. */
export const SLOTS = {
    icon: {
        label: 'Icon',
        node: <CreditCard size={16} aria-hidden="true" />,
        code: '<CreditCard size={16} aria-hidden="true" />',
        imports: { icons: ['CreditCard'] },
    },
    tag: {
        label: 'Tag',
        node: <TagV2 text="New" size={TagV2Size.XS} />,
        code: '<TagV2 text="New" size={TagV2Size.XS} />',
        imports: { blend: ['TagV2', 'TagV2Size'] },
    },
    badge: {
        label: 'Badge',
        node: <Badge count={3} />,
        code: '<Badge count={3} />',
        imports: { blend: ['Badge'] },
    },
    avatar: {
        label: 'Avatar',
        node: (
            <AvatarV2 alt="Asha Rao" fallbackText="AR" size={AvatarV2Size.SM} />
        ),
        code: '<AvatarV2 alt="Asha Rao" fallbackText="AR" size={AvatarV2Size.SM} />',
        imports: { blend: ['AvatarV2', 'AvatarV2Size'] },
    },
} satisfies Record<string, SlotPreset>

export type SlotName = keyof typeof SLOTS

export const getSlot = (name: unknown): SlotPreset | undefined =>
    SLOTS[name as SlotName]
