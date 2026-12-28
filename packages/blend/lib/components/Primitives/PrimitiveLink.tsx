import React, { forwardRef, type JSX } from 'react'
import { styled, css } from 'styled-components'
import {
    createStyleSystem,
    type StateName,
    type StylePropName,
    type StyleProps,
} from './shared/styleSystem'

const STYLE_PROPS = [
    'color',
    'fontSize',
    'fontWeight',
    'lineHeight',
    'letterSpacing',
    'textAlign',
    'textTransform',
    'textOverflow',
    'textDecoration',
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
    'marginTop',
    'marginBottom',
    'marginLeft',
    'marginRight',
    'display',
    'width',
    'height',
    'cursor',
    'whiteSpace',
    'transition',
    'backgroundColor',
    'border',
    'borderRadius',
    'outline',
    'opacity',
    'gap',
    'alignItems',
    'justifyContent',
    'minWidth',
    'maxWidth',
    'background',
    'boxShadow',
    'transform',
] as const satisfies readonly StylePropName[]

const STATES = [
    '_hover',
    '_focus',
    '_active',
    '_disabled',
    '_visited',
    '_focusVisible',
] as const satisfies readonly StateName[]

type StateStyles = { [S in (typeof STATES)[number]]?: StyledLinkProps }

type StyledLinkProps = StateStyles & StyleProps<(typeof STYLE_PROPS)[number]>

const { getStyles, getStateStyles, shouldForwardProp } = createStyleSystem({
    props: STYLE_PROPS,
    states: STATES,
    // An anchor never matches `:disabled`
    selectors: { _disabled: '&[aria-disabled="true"]' },
})

const StyledLink = styled.a.withConfig({ shouldForwardProp })<StyledLinkProps>(
    (props) => css({ ...getStyles(props), ...getStateStyles(props) })
)

type SemanticLinkTag = keyof Pick<JSX.IntrinsicElements, 'a' | 'span' | 'div'>

export type PrimitiveLinkProps = StyledLinkProps &
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'color' | 'as'> & {
        as?: SemanticLinkTag
        children?: React.ReactNode
        ref?: React.Ref<HTMLAnchorElement>
    }

/**
 * PrimitiveLink Component
 * @description
 * A highly customizable anchor component styled via props.
 */
const PrimitiveLink = forwardRef<HTMLAnchorElement, PrimitiveLinkProps>(
    ({ children, ...rest }, ref) => {
        return (
            <StyledLink ref={ref} {...rest}>
                {children}
            </StyledLink>
        )
    }
)

PrimitiveLink.displayName = 'PrimitiveLink'

export default PrimitiveLink
