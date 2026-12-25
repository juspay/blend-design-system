import {
    Avatar,
    AvatarOnlinePosition,
    AvatarShape,
    AvatarSize,
    type AvatarProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    options,
    showObject,
    slot,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<AvatarProps>({
    name: 'Avatar',
    component: Avatar,
    initial: { alt: 'Asha Rao', fallback: 'AR' },
    defaults: {
        size: AvatarSize.MD,
        shape: AvatarShape.CIRCULAR,
        onlinePosition: AvatarOnlinePosition.TOP,
    },
    controls: {
        ...texts('Content', ['src', 'alt', 'fallback']),
        size: options('Appearance', { AvatarSize }),
        shape: options('Appearance', { AvatarShape }),
        ...toggles('State', ['online']),
        onlinePosition: options('State', { AvatarOnlinePosition }),
        skeleton: showObject('State'),
        leadingSlot: slot('Slots'),
        trailingSlot: slot('Slots'),
    },
    presets: {
        Online: { size: AvatarSize.LG, online: true },
        Rounded: { shape: AvatarShape.ROUNDED, size: AvatarSize.XL },
    },
})
