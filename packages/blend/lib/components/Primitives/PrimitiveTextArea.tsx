import React, { forwardRef } from 'react'
import { styled, css, type CSSObject } from 'styled-components'
import { FOUNDATION_THEME } from '../../tokens'
import {
    createStyleSystem,
    type StateName,
    type StylePropName,
    type StyleProps,
} from './shared/styleSystem'

const STYLE_PROPS = [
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
    'contentCentered',
    'backgroundColor',
    'border',
    'borderTop',
    'borderBottom',
    'borderLeft',
    'borderRight',
    'boxShadow',
    'outline',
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
    'resize',
    'fontFamily',
    'fontSize',
    'fontWeight',
    'color',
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

type StateStyles = { [S in (typeof STATES)[number]]?: PrimitiveTextareaProps }

type PrimitiveTextareaProps = StateStyles &
    StyleProps<(typeof STYLE_PROPS)[number]> & {
        placeholderStyles?: CSSObject
    }

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> &
    PrimitiveTextareaProps

const { getStyles, getStateStyles, shouldForwardProp } = createStyleSystem({
    props: STYLE_PROPS,
    states: STATES,
    blocked: ['placeholderStyles'],
})

const BASE_DEFAULTS: CSSObject = {
    // A transparent shadow lets the focus ring transition in
    boxShadow: '0 0 0 0 transparent',
    scrollPadding: 6,
    scrollbarWidth: 'thin',
    scrollbarColor: `${FOUNDATION_THEME.colors.gray[300]} transparent`,
}

const StyledTextarea = styled.textarea.withConfig({
    shouldForwardProp,
})<TextareaProps>((props) => {
    const base = { ...BASE_DEFAULTS, ...getStyles(props) }
    const stateStyles = getStateStyles(props)

    const placeholderStyle = props.placeholderStyles
        ? {
              '&::placeholder': props.placeholderStyles,
              '&::-webkit-input-placeholder': props.placeholderStyles,
              '&::-moz-placeholder': props.placeholderStyles,
              '&:-ms-input-placeholder': props.placeholderStyles,
              '&:-moz-placeholder': props.placeholderStyles,
          }
        : {}

    const outline: CSSObject = {
        '&:focus-visible': {
            ...(stateStyles['&:focus-visible'] as CSSObject | undefined),
            outline: 'none !important',
        },
    }

    return css({
        ...base,
        ...placeholderStyle,
        ...stateStyles,
        ...outline,
    })
})

const PrimitiveTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    (props, ref) => {
        return <StyledTextarea {...props} ref={ref} />
    }
)

PrimitiveTextarea.displayName = 'PrimitiveTextarea'

export default PrimitiveTextarea
