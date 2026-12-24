import React, { type JSX, forwardRef } from 'react'
import { styled, css } from 'styled-components'
import {
    createStyleSystem,
    type StateName,
    type StylePropName,
    type StyleProps,
} from '../shared/styleSystem'

const STYLE_PROPS = [
    'color',
    'padding',
    'paddingTop',
    'paddingBottom',
    'paddingLeft',
    'paddingRight',
    'paddingX',
    'paddingY',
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
    'gridTemplateRows',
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
    'backgroundImage',
    'backgroundSize',
    'border',
    'outline',
    'outlineColor',
    'outlineWidth',
    'outlineStyle',
    'outlineOffset',
    'borderTop',
    'borderBottom',
    'borderLeft',
    'borderRight',
    'boxShadow',
    'cursor',
    'overflow',
    'overflowX',
    'overflowY',
    'whiteSpace',
    'position',
    'inset',
    'top',
    'right',
    'bottom',
    'left',
    'zIndex',
    'pointerEvents',
    'opacity',
    'fontSize',
    'fontWeight',
    'lineHeight',
    'letterSpacing',
    'textAlign',
    'textTransform',
    'userSelect',
    'transform',
    'willChange',
    'transformOrigin',
    'backfaceVisibility',
    'transition',
    'transitionDuration',
    'transitionTimingFunction',
    'transitionDelay',
    'textOverflow',
] as const satisfies readonly StylePropName[]

const STATES = [
    '_hover',
    '_highlighted',
    '_focus',
    '_active',
    '_disabled',
    '_visited',
    '_focusVisible',
] as const satisfies readonly StateName[]

export type StateStyles = { [S in (typeof STATES)[number]]?: StyledBlockProps }

type StyledBlockProps = StateStyles & StyleProps<(typeof STYLE_PROPS)[number]>

const { getStyles, getStateStyles, shouldForwardProp } = createStyleSystem({
    props: STYLE_PROPS,
    states: STATES,
})

const StyledBlock = styled.div.withConfig({
    shouldForwardProp,
})<StyledBlockProps>((props) =>
    css({ ...getStyles(props), ...getStateStyles(props) })
)

type SemanticTagType = keyof Pick<
    JSX.IntrinsicElements,
    | 'div'
    | 'section'
    | 'article'
    | 'header'
    | 'footer'
    | 'main'
    | 'span'
    | 'nav'
    | 'hr'
    | 'label'
    | 'button'
>

export type BlockProps = StyledBlockProps &
    Omit<React.HTMLAttributes<HTMLElement>, 'as' | 'color'> & {
        children?: React.ReactNode
        as?: SemanticTagType
    }

/**
 * Block Component
 * @description
 * The Block component is a primitive component that renders a styled div element.
 * It is used to create consistent spacing and layout patterns across the application.
 *
 * @todo
 * - Add support for focus-visible outline
 */
const Block = forwardRef<HTMLDivElement, BlockProps>(
    ({ children, as, ...rest }, ref) => {
        return (
            <StyledBlock ref={ref} {...rest} as={as}>
                {children}
            </StyledBlock>
        )
    }
)

Block.displayName = 'Block'

export default Block
