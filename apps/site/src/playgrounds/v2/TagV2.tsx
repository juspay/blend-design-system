import {
    TagV2,
    TagV2Color,
    TagV2Size,
    TagV2SubType,
    TagV2Type,
    type TagV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    omit,
    options,
    slotObject,
    text,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<TagV2Props>({
    name: 'TagV2',
    component: TagV2,
    initial: { text: 'Captured', color: TagV2Color.SUCCESS },
    defaults: {
        size: TagV2Size.SM,
        type: TagV2Type.SUBTLE,
        subType: TagV2SubType.SQUARICAL,
    },
    controls: {
        text: text('Content'),
        color: options('Appearance', { TagV2Color }),
        type: options('Appearance', { TagV2Type }),
        subType: options('Appearance', { TagV2SubType }),
        size: options('Appearance', { TagV2Size }),
        skeleton: toggle('State', {
            as: (showSkeleton) => ({ showSkeleton }),
            asCode: (code) => `{ showSkeleton: ${code} }`,
        }),
        leftSlot: slotObject('Slots'),
        rightSlot: slotObject('Slots'),
        tagGroupPosition: omit('TagGroupV2 sets this on its tags.'),
    },
    presets: {
        Failed: { text: 'Failed', color: TagV2Color.ERROR },
        Attentive: { type: TagV2Type.ATTENTIVE },
    },
})
