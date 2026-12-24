import {
    Tag,
    TagColor,
    TagShape,
    TagSize,
    TagVariant,
    type TagWithSkeletonProps,
} from '@juspay/blend-design-system'
import type { BlockProps } from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import {
    definePlayground,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<TagWithSkeletonProps, BlockProps>({
    name: 'Tag',
    component: Tag,
    initial: { text: 'Captured', color: TagColor.SUCCESS },
    defaults: {
        size: TagSize.SM,
        variant: TagVariant.SUBTLE,
        shape: TagShape.SQUARICAL,
        skeletonVariant: 'pulse',
    },
    controls: {
        text: text('Content'),
        color: options('Appearance', { TagColor }),
        variant: options('Appearance', { TagVariant }),
        shape: options('Appearance', { TagShape }),
        size: options('Appearance', { TagSize }),
        ...toggles('State', ['showSkeleton']),
        skeletonVariant: options('State', ['pulse', 'wave', 'shimmer']),
        ...texts('Layout', ['width', 'maxWidth']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
        splitTagPosition: omit('SplitTag sets this on its tags.'),
    },
    presets: {
        Failed: { text: 'Failed', color: TagColor.ERROR },
        Attentive: { variant: TagVariant.ATTENTIVE },
    },
})
