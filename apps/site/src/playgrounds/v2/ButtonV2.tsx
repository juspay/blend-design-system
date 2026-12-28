import type { ButtonHTMLAttributes } from 'react'
import {
    ButtonV2,
    ButtonV2Size,
    ButtonV2State,
    ButtonV2SubType,
    ButtonV2Type,
    type ButtonV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    omit,
    options,
    slotObject,
    text,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<
    ButtonV2Props,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'ButtonV2',
    component: ButtonV2,
    initial: { text: 'Create payment', leftSlot: 'icon' },
    defaults: {
        buttonType: ButtonV2Type.PRIMARY,
        size: ButtonV2Size.SMALL,
        subType: ButtonV2SubType.DEFAULT,
        state: ButtonV2State.DEFAULT,
        justifyContent: 'center',
    },
    controls: {
        text: text('Content'),
        'aria-label': text('Content'),
        buttonType: options('Appearance', { ButtonV2Type }),
        size: options('Appearance', { ButtonV2Size }),
        subType: options('Appearance', { ButtonV2SubType }),
        state: options('State', { ButtonV2State }),
        loading: toggle('State'),
        disabled: toggle('State'),
        skeleton: toggle('State', {
            as: (showSkeleton) => ({ showSkeleton }),
            asCode: () => '{ showSkeleton: true }',
        }),
        width: text('Layout'),
        minWidth: text('Layout'),
        maxWidth: text('Layout'),
        justifyContent: options('Layout', [
            'flex-start',
            'center',
            'flex-end',
            'space-between',
        ]),
        leftSlot: slotObject('Slots'),
        rightSlot: slotObject('Slots'),
        buttonGroupPosition: omit('ButtonGroupV2 sets this on its buttons.'),
    },
    events: ['onClick', 'onFocus', 'onBlur'],
    presets: {
        Loading: { loading: true },
        'Icon only': {
            text: '',
            subType: ButtonV2SubType.ICON_ONLY,
            'aria-label': 'Create payment',
        },
        Danger: {
            text: 'Delete',
            buttonType: ButtonV2Type.DANGER,
            leftSlot: undefined,
        },
        'Full width': { width: '100%' },
    },
})
