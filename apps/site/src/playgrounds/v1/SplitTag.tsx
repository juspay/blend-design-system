import {
    SplitTag,
    TagColor,
    TagShape,
    TagSize,
    TagVariant,
    type SplitTagProps,
} from '@juspay/blend-design-system'
import { definePlayground, json, options } from '../../engine/definePlayground'

const enums = { color: { TagColor }, variant: { TagVariant } }

export default definePlayground<SplitTagProps>({
    name: 'SplitTag',
    component: SplitTag,
    initial: {
        primaryTag: { text: 'UPI', color: TagColor.PRIMARY },
        secondaryTag: { text: '1,284', color: TagColor.NEUTRAL },
    },
    defaults: { size: TagSize.MD, shape: TagShape.SQUARICAL },
    controls: {
        size: options('Appearance', { TagSize }),
        shape: options('Appearance', { TagShape }),
        primaryTag: json('Data', { enums }),
        secondaryTag: json('Data', { enums }),
    },
    presets: { Rounded: { shape: TagShape.ROUNDED } },
})
