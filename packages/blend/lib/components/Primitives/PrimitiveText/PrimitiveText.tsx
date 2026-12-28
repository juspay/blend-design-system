import React, { forwardRef, type JSX } from 'react'
import { styled, css, type CSSObject } from 'styled-components'
import {
    createStyleSystem,
    type StateName,
    type StylePropName,
    type StyleProps,
} from '../shared/styleSystem'

// --------------------
// Types
// --------------------

export type SemanticTagType = keyof Pick<
    JSX.IntrinsicElements,
    | 'p'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'span'
    | 'code'
    | 'q'
    | 'small'
    | 'label'
>

const STYLE_PROPS = [
    'fontWeight',
    'color',
    'textAlign',
    'letterSpacing',
    'fontFamily',
    'opacity',
    'margin',
    'marginX',
    'marginY',
    'padding',
    'paddingX',
    'paddingY',
    'fontSize',
    'lineHeight',
    'truncate',
    'userSelect',
    'textTransform',
    'position',
    'top',
    'left',
    'bottom',
    'right',
] as const satisfies readonly StylePropName[]

const STATES = [
    '_hover',
    '_focus',
    '_active',
    '_disabled',
    '_focusVisible',
] as const satisfies readonly StateName[]

type StateStyles = { [S in (typeof STATES)[number]]?: BasePrimitiveTextProps }

export type BasePrimitiveTextProps = StyleProps<
    (typeof STYLE_PROPS)[number]
> & {
    name?: CSSObject['name']
    htmlFor?: CSSObject['htmlFor']
}

export type PrimitiveTextProps = BasePrimitiveTextProps & StateStyles

export type TextProps = PrimitiveTextProps &
    Omit<React.HTMLAttributes<HTMLElement>, 'color'> & {
        children: React.ReactNode
        as?: SemanticTagType
    }

// --------------------
// Styled Component
// --------------------

const { getStyles, getStateStyles, shouldForwardProp } = createStyleSystem({
    props: STYLE_PROPS,
    states: STATES,
})

const BASE_DEFAULTS: CSSObject = {
    fontWeight: 400,
    letterSpacing: 'normal',
    textAlign: 'left',
    opacity: 1,
    fontFamily: 'inherit',
}

const StyledPrimitiveText = styled.p.withConfig({
    shouldForwardProp,
})<PrimitiveTextProps>((props) =>
    css({ ...BASE_DEFAULTS, ...getStyles(props), ...getStateStyles(props) })
)

// --------------------
// Component
// --------------------

/**
 * PrimitiveText Component
 * @description
 * A low-level text primitive that renders styled text without variant abstraction.
 *
 * @param {React.ReactNode} children - The content to render.
 * @param {SemanticTagType} as - Optional semantic tag to render as.
 * @param {PrimitiveTextProps} rest - Styling props.
 */
const PrimitiveText = forwardRef<HTMLElement, TextProps>(
    ({ id, children, as, ...rest }, ref) => {
        return (
            <StyledPrimitiveText
                // `as` decides the element, so the ref is only an HTMLElement
                ref={ref as React.Ref<HTMLParagraphElement>}
                id={id}
                as={as}
                {...rest}
            >
                {children}
            </StyledPrimitiveText>
        )
    }
)

PrimitiveText.displayName = 'PrimitiveText'

export default PrimitiveText
