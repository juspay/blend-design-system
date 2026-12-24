import React, { forwardRef } from 'react'
import { styled, css, type CSSObject } from 'styled-components'
import {
    createStyleSystem,
    type StateName,
    type StylePropName,
    type StyleProps,
} from '../shared/styleSystem'

const STYLE_PROPS = [
    'padding',
    'paddingX',
    'paddingY',
    'paddingTop',
    'paddingBottom',
    'paddingLeft',
    'paddingRight',
    'margin',
    'marginX',
    'marginY',
    'display',
    'justifyContent',
    'alignItems',
    'gap',
    'contentCentered',
    'width',
    'height',
    'size',
    'minWidth',
    'maxWidth',
    'minHeight',
    'maxHeight',
    'flexGrow',
    'flexShrink',
    'flexBasis',
    'position',
    'top',
    'right',
    'bottom',
    'left',
    'zIndex',
    'backgroundColor',
    'background',
    'color',
    'border',
    'borderTop',
    'borderRight',
    'borderBottom',
    'borderLeft',
    'borderRadius',
    'boxShadow',
    'opacity',
    'textAlign',
    'whiteSpace',
    'overflow',
    'overflowX',
    'overflowY',
    'cursor',
    'outline',
    'outlineOffset',
    'outlineStyle',
    'outlineWidth',
    'outlineColor',
    'transform',
    'transition',
    'fontWeight',
    'fontSize',
    'fontFamily',
    'lineHeight',
    'textDecoration',
    'textUnderlineOffset',
    'textTransform',
    'willChange',
    'transformOrigin',
    'backfaceVisibility',
    'transitionDuration',
    'transitionTimingFunction',
    'transitionDelay',
] as const satisfies readonly StylePropName[]

const STATES = [
    '_hover',
    '_focus',
    '_active',
    '_disabled',
    '_visited',
    '_focusVisible',
    '_focusWithin',
] as const satisfies readonly StateName[]

type StateStyles = {
    [S in (typeof STATES)[number]]?: PrimitiveButtonStyleProps
}

type PrimitiveButtonStyleProps = StateStyles &
    StyleProps<(typeof STYLE_PROPS)[number]>

type PrimitiveButtonProps = PrimitiveButtonStyleProps & { disabled?: boolean }

const { getStyles, getStateStyles, shouldForwardProp } = createStyleSystem({
    props: STYLE_PROPS,
    states: STATES,
    blocked: ['variant'],
})

const getBaseDefaults = (props: PrimitiveButtonProps): CSSObject => ({
    appearance: 'none',
    outline: 'none',
    border: 'none',
    fontFamily: 'inherit',
    // Dim a disabled button only when the caller has not styled that state:
    // `_disabled` tokens already carry the disabled colors.
    opacity: props.disabled && !props._disabled ? 0.6 : 1,
})

// Styled button
const StyledButton = styled.button.withConfig({
    shouldForwardProp,
})<PrimitiveButtonProps>((props) =>
    css({
        ...getBaseDefaults(props),
        ...getStyles(props),
        ...getStateStyles(props),
    })
)

// Exported props
export type ButtonProps = PrimitiveButtonProps &
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> & {
        children?: React.ReactNode
    }

// Component
const PrimitiveButton = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ children, disabled, cursor, type = 'button', ...rest }, ref) => {
        return (
            <StyledButton
                disabled={disabled}
                cursor={cursor}
                ref={ref}
                type={type}
                {...rest}
            >
                {children}
            </StyledButton>
        )
    }
)

PrimitiveButton.displayName = 'PrimitiveButton'

export default PrimitiveButton
