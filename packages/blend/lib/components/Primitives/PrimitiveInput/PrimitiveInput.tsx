import React, { forwardRef } from 'react'
import { styled, css, type CSSObject } from 'styled-components'
import {
    createStyleSystem,
    type StateName,
    type StylePropName,
    type StyleProps,
} from '../shared/styleSystem'

const STYLE_PROPS = [
    'color',
    'fontSize',
    'fontWeight',
    'lineHeight',
    'placeholderColor',
    'padding',
    'paddingTop',
    'paddingBottom',
    'paddingLeft',
    'paddingRight',
    'paddingX',
    'paddingY',
    'paddingInlineStart',
    'paddingInlineEnd',
    'margin',
    'marginTop',
    'marginBottom',
    'marginLeft',
    'marginRight',
    'marginX',
    'marginY',
    'display',
    'flexDirection',
    'justifyContent',
    'alignItems',
    'flexWrap',
    'flexGrow',
    'flexShrink',
    'flexBasis',
    'gap',
    'rowGap',
    'columnGap',
    'alignContent',
    'alignSelf',
    'justifySelf',
    'borderRadius',
    'borderTopLeftRadius',
    'borderTopRightRadius',
    'borderBottomLeftRadius',
    'borderBottomRightRadius',
    'width',
    'height',
    'minWidth',
    'minHeight',
    'maxWidth',
    'maxHeight',
    'size',
    'contentCentered',
    'backgroundColor',
    'border',
    'borderTop',
    'borderBottom',
    'borderLeft',
    'borderRight',
    'boxShadow',
    'outline',
    'outlineColor',
    'outlineWidth',
    'outlineStyle',
    'outlineOffset',
    'cursor',
    'overflow',
    'overflowX',
    'overflowY',
    'position',
    'inset',
    'top',
    'right',
    'bottom',
    'left',
    'zIndex',
    'pointerEvents',
    'opacity',
    'transition',
    'transitionProperty',
    'transitionDuration',
    'transitionTimingFunction',
    'transitionDelay',
] as const satisfies readonly StylePropName[]

const STATES = [
    '_hover',
    '_focus',
    '_focusVisible',
    '_focusWithin',
    '_active',
    '_disabled',
    '_visited',
] as const satisfies readonly StateName[]

type StateStyles = { [S in (typeof STATES)[number]]?: PrimitiveInputProps }

type PrimitiveInputProps = StateStyles &
    StyleProps<(typeof STYLE_PROPS)[number]> & {
        placeholderStyles?: CSSObject
    }

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> &
    PrimitiveInputProps & {
        as?: 'input' | 'textarea'
        key?: string | number
        ref?: React.Ref<HTMLInputElement>
    }

const { getStyles, getStateStyles, shouldForwardProp } = createStyleSystem({
    props: STYLE_PROPS,
    states: STATES,
    blocked: ['placeholderStyles'],
})

const BASE_DEFAULTS: CSSObject = {
    // A transparent shadow lets the focus ring transition in
    boxShadow: '0 0 0 0 transparent',
}

const StyledInput = styled.input.withConfig({
    shouldForwardProp,
})<InputProps>((props) => {
    const base = { ...BASE_DEFAULTS, ...getStyles(props) }
    const stateStyles = getStateStyles(props)

    const placeholderStyle = props.placeholderStyles
        ? {
              '::placeholder': props.placeholderStyles,
              '::-webkit-input-placeholder': props.placeholderStyles, // Safari / Chrome
              '::-moz-placeholder': props.placeholderStyles, // Firefox
              ':-ms-input-placeholder': props.placeholderStyles, // IE
              ':-moz-placeholder': props.placeholderStyles, // Old Firefox
          }
        : {}

    // Hide the spin button for number input
    //TODO: How to make this better
    const hideSpinButton: CSSObject = {
        '&::-webkit-inner-spin-button': {
            display: 'none',
            margin: 0,
        },
        '&::-webkit-outer-spin-button': {
            display: 'none',
            margin: 0,
        },
    }

    const outline: CSSObject = {
        '&:focus-visible': {
            outline: 'none !important',
        },
    }

    const autofillStyles: CSSObject = {
        '&:-webkit-autofill': {
            WebkitBoxShadow: `0 0 0 1000px ${props.backgroundColor || 'transparent'} inset !important`,
            WebkitTextFillColor: `${props.color || 'inherit'} !important`,
            transition: 'background-color 5000s ease-in-out 0s',
        },
        '&:-webkit-autofill:hover': {
            WebkitBoxShadow: `0 0 0 1000px ${props._hover?.backgroundColor || props.backgroundColor || 'transparent'} inset !important`,
            WebkitTextFillColor: `${props._hover?.color || props.color || 'inherit'} !important`,
        },
        '&:-webkit-autofill:focus': {
            WebkitBoxShadow: `0 0 0 1000px ${props._focus?.backgroundColor || props.backgroundColor || 'transparent'} inset !important`,
            WebkitTextFillColor: `${props._focus?.color || props.color || 'inherit'} !important`,
        },
        '&:-webkit-autofill:active': {
            WebkitBoxShadow: `0 0 0 1000px ${props._active?.backgroundColor || props.backgroundColor || 'transparent'} inset !important`,
            WebkitTextFillColor: `${props._active?.color || props.color || 'inherit'} !important`,
        },
    }

    return css({
        ...base,
        ...placeholderStyle,
        ...stateStyles,
        ...outline,
        ...hideSpinButton,
        ...autofillStyles,
    })
})

const PrimitiveInput: React.FC<InputProps> = forwardRef<
    HTMLInputElement,
    InputProps
>(({ as, ...props }, ref) => {
    return (
        <StyledInput
            as={as}
            name={props.name}
            id={props.id ?? (props.name as string | undefined)}
            {...props}
            ref={ref}
        />
    )
})

export default PrimitiveInput
