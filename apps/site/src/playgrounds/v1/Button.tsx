import type { ButtonHTMLAttributes } from 'react'
import {
    Button,
    ButtonSize,
    ButtonState,
    ButtonSubType,
    ButtonType,
    type ButtonProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    omit,
    options,
    slot,
    text,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<
    ButtonProps,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'Button',
    component: Button,
    initial: { text: 'Create payment', leadingIcon: 'icon' },
    defaults: {
        buttonType: ButtonType.PRIMARY,
        size: ButtonSize.SMALL,
        subType: ButtonSubType.DEFAULT,
        state: ButtonState.DEFAULT,
        skeletonVariant: 'pulse',
        justifyContent: 'center',
    },
    controls: {
        text: text('Content'),
        'aria-label': text('Content'),
        buttonType: options('Appearance', { ButtonType }),
        size: options('Appearance', { ButtonSize }),
        subType: options('Appearance', { ButtonSubType }),
        state: options('State', { ButtonState }),
        loading: toggle('State'),
        disabled: toggle('State'),
        showSkeleton: toggle('State'),
        skeletonVariant: options('State', ['pulse', 'wave', 'shimmer']),
        fullWidth: toggle('Layout'),
        width: text('Layout'),
        justifyContent: options('Layout', [
            'flex-start',
            'center',
            'flex-end',
            'space-between',
        ]),
        leadingIcon: slot('Slots'),
        trailingIcon: slot('Slots'),
        buttonGroupPosition: omit('ButtonGroup sets this on its buttons.'),
    },
    events: ['onClick', 'onFocus', 'onBlur'],
    presets: {
        Loading: { loading: true },
        'Icon only': {
            text: '',
            subType: ButtonSubType.ICON_ONLY,
            'aria-label': 'Create payment',
        },
        Danger: {
            text: 'Delete',
            buttonType: ButtonType.DANGER,
            leadingIcon: undefined,
        },
    },
})
