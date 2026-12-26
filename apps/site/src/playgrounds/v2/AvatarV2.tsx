import {
    AvatarV2,
    AvatarV2Shape,
    AvatarV2Size,
    AvatarV2Status,
    type AvatarV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    options,
    showObject,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<AvatarV2Props>({
    name: 'AvatarV2',
    component: AvatarV2,
    initial: { alt: 'Asha Rao', fallbackText: 'AR' },
    defaults: { size: AvatarV2Size.MD },
    controls: {
        ...texts('Content', ['src', 'alt', 'fallbackText']),
        size: options('Appearance', { AvatarV2Size }),
        shape: options('Appearance', { AvatarV2Shape }),
        backgroundColor: text('Appearance'),
        status: options(
            'State',
            { AvatarV2Status },
            {
                as: (type) => ({ type }),
                asCode: (code) => `{ type: ${code} }`,
            }
        ),
        ...toggles('State', ['disabled']),
        skeleton: showObject('State'),
        ...texts('Layout', ['width', 'height']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
    },
    events: ['onImageLoad', 'onImageError'],
    presets: {
        Online: { size: AvatarV2Size.LG, status: AvatarV2Status.ONLINE },
        Rounded: { shape: AvatarV2Shape.ROUNDED, size: AvatarV2Size.XL },
    },
})
