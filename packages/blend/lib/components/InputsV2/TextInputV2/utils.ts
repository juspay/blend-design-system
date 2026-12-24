import { SingleSelectV2Variant } from '../../SingleSelectV2/singleSelectV2.types'
import type { SingleSelectV2Props } from '../../SingleSelectV2/singleSelectV2.types'
import { InputStateV2 } from '../inputV2.types'
import type { EmbeddedSingleSelectOptions } from './TextInputV2.types'

/**
 * @deprecated Fixed to the default palette. The V2 inputs read their
 * `focusStyle` token instead; this stays only because it is exported.
 */
export const FOCUS_RING_STYLES = {
    boxShadow: '0 0 0 3px #EFF6FF',
    backgroundColor: 'rgba(239, 246, 255, 0.15)',
} as const

export const TRANSITION =
    'border 200ms ease-in-out, box-shadow 200ms ease-in-out, background-color 200ms ease-in-out'

export const getInputState = (
    error?: { show: boolean } | null,
    disabled?: boolean
): InputStateV2 => {
    if (error?.show) return InputStateV2.ERROR
    if (disabled) return InputStateV2.DISABLED
    return InputStateV2.DEFAULT
}

export const getVerticalInputPadding = ({
    isSmallScreenWithLargeSize,
    inputFocusedOrWithValue,
    hasLabel,
    paddingTop,
    paddingBottom,
}: {
    isSmallScreenWithLargeSize: boolean
    inputFocusedOrWithValue: boolean
    hasLabel: boolean
    paddingTop: number
    paddingBottom: number
}) => {
    const shouldFloat =
        hasLabel && isSmallScreenWithLargeSize && inputFocusedOrWithValue

    const top = shouldFloat ? paddingTop * 1.5 : paddingTop
    const bottom = shouldFloat ? paddingBottom / 2 : paddingBottom

    return { top, bottom }
}

/** Spreads full `SingleSelectV2` config, then applies TextInputV2 embed defaults and field-level disabled/label. */
export function toEmbeddedSingleSelectV2Props(
    config: SingleSelectV2Props,
    options: EmbeddedSingleSelectOptions
): SingleSelectV2Props {
    const {
        fieldLabel,
        fallbackAriaLabel = 'Select option',
        fieldDisabled,
        singleSelectV2Size,
        menuAlignment,
        menuSideOffset,
        menuAlignOffset,
        defaultSingleSelectGroupPosition,
    } = options

    return {
        ...config,
        variant: SingleSelectV2Variant.NO_CONTAINER,
        inline: true,
        size: singleSelectV2Size,
        disabled: fieldDisabled,
        'aria-label': config['aria-label'] ?? fieldLabel ?? fallbackAriaLabel,
        singleSelectGroupPosition:
            config.singleSelectGroupPosition ??
            defaultSingleSelectGroupPosition,
        menuPosition: {
            alignment: menuAlignment,
            sideOffset: menuSideOffset,
            alignOffset: menuAlignOffset,
            ...config.menuPosition,
        },
        triggerDimensions: config.triggerDimensions ?? {
            width: 'max-content',
        },
    }
}
