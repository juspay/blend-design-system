'use client'

import { forwardRef } from 'react'
import { Drawer as VaulDrawer } from 'vaul'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import Block from '../Primitives/Block/Block'
import { useDrawerV2Context } from './context'
import type { DrawerV2TokensType } from './drawerV2.tokens.types'
import type {
    DrawerV2BodyProps,
    DrawerV2BodyRef,
    DrawerV2ContentProps,
    DrawerV2ContentRef,
    DrawerV2DescriptionProps,
    DrawerV2DescriptionRef,
    DrawerV2FooterProps,
    DrawerV2FooterRef,
    DrawerV2HandleProps,
    DrawerV2HandleRef,
    DrawerV2HeaderProps,
    DrawerV2HeaderRef,
    DrawerV2OverlayProps,
    DrawerV2OverlayRef,
    DrawerV2TitleProps,
    DrawerV2TitleRef,
} from './types'
import {
    getDrawerV2ContentLayout,
    getDrawerV2TextStyle,
    isVerticalDrawer,
} from './utils'

// Parts for DrawerV2Variant.STYLED. A consumer `style` always wins over the
// token values.

const useDrawerV2Tokens = () =>
    useResponsiveTokens<DrawerV2TokensType>('DRAWERV2')

export const StyledDrawerV2Overlay = forwardRef<
    DrawerV2OverlayRef,
    DrawerV2OverlayProps
>(({ children, style, ...props }, ref) => {
    const { overlay } = useDrawerV2Tokens()
    return (
        <VaulDrawer.Overlay
            ref={ref}
            {...props}
            style={{ backdropFilter: overlay.backdropFilter, ...style }}
            asChild
        >
            <Block
                position="fixed"
                inset={0}
                zIndex={overlay.zIndex}
                backgroundColor={overlay.backgroundColor}
            >
                {children}
            </Block>
        </VaulDrawer.Overlay>
    )
})
StyledDrawerV2Overlay.displayName = 'StyledDrawerV2Overlay'

export const StyledDrawerV2Handle = forwardRef<
    DrawerV2HandleRef,
    DrawerV2HandleProps
>(({ style, ...props }, ref) => {
    const { handle } = useDrawerV2Tokens()
    // Inline because vaul's own [data-vaul-handle] rule has the same
    // specificity as a class.
    return (
        <VaulDrawer.Handle
            ref={ref}
            {...props}
            style={{
                flexShrink: 0,
                opacity: 1,
                width: handle.width,
                height: handle.height,
                marginTop: handle.marginTop,
                marginBottom: handle.marginBottom,
                borderRadius: handle.borderRadius,
                backgroundColor: handle.backgroundColor,
                ...style,
            }}
        />
    )
})
StyledDrawerV2Handle.displayName = 'StyledDrawerV2Handle'

export const StyledDrawerV2Content = forwardRef<
    DrawerV2ContentRef,
    DrawerV2ContentProps
>(({ children, style, showHandle = true, ...props }, ref) => {
    const { content } = useDrawerV2Tokens()
    const { direction, hasSnapPoints } = useDrawerV2Context()
    // preventCycle: vaul's handle otherwise closes the drawer on a click, even
    // a non-dismissible one.
    const handle = showHandle && isVerticalDrawer(direction) && (
        <StyledDrawerV2Handle preventCycle />
    )

    return (
        <VaulDrawer.Content
            ref={ref}
            {...props}
            style={{ boxSizing: 'border-box', ...style }}
            asChild
        >
            <Block
                position="fixed"
                zIndex={content.zIndex}
                display="flex"
                flexDirection="column"
                overflow="hidden"
                outline="none"
                backgroundColor={content.backgroundColor}
                boxShadow={content.boxShadow}
                border={content.border}
                borderRadius={content.borderRadius[direction]}
                {...getDrawerV2ContentLayout(direction, hasSnapPoints, content)}
            >
                {direction !== 'top' && handle}
                {children}
                {direction === 'top' && handle}
            </Block>
        </VaulDrawer.Content>
    )
})
StyledDrawerV2Content.displayName = 'StyledDrawerV2Content'

export const StyledDrawerV2Title = forwardRef<
    DrawerV2TitleRef,
    DrawerV2TitleProps
>(({ style, ...props }, ref) => {
    const { header } = useDrawerV2Tokens()
    return (
        <VaulDrawer.Title
            ref={ref}
            {...props}
            style={{ ...getDrawerV2TextStyle(header.title), ...style }}
        />
    )
})
StyledDrawerV2Title.displayName = 'StyledDrawerV2Title'

export const StyledDrawerV2Description = forwardRef<
    DrawerV2DescriptionRef,
    DrawerV2DescriptionProps
>(({ style, ...props }, ref) => {
    const { header } = useDrawerV2Tokens()
    return (
        <VaulDrawer.Description
            ref={ref}
            {...props}
            style={{ ...getDrawerV2TextStyle(header.description), ...style }}
        />
    )
})
StyledDrawerV2Description.displayName = 'StyledDrawerV2Description'

export const StyledDrawerV2Header = forwardRef<
    DrawerV2HeaderRef,
    DrawerV2HeaderProps
>((props, ref) => {
    const { header } = useDrawerV2Tokens()
    return (
        <Block
            ref={ref}
            display="flex"
            flexDirection="column"
            flexShrink={0}
            gap={header.gap}
            paddingTop={header.paddingTop}
            paddingRight={header.paddingRight}
            paddingBottom={header.paddingBottom}
            paddingLeft={header.paddingLeft}
            {...props}
        />
    )
})
StyledDrawerV2Header.displayName = 'StyledDrawerV2Header'

export const StyledDrawerV2Body = forwardRef<
    DrawerV2BodyRef,
    DrawerV2BodyProps
>((props, ref) => {
    const { body } = useDrawerV2Tokens()
    return (
        <Block
            ref={ref}
            flexGrow={1}
            flexShrink={1}
            minHeight={0}
            overflowY="auto"
            color={body.color}
            paddingTop={body.paddingTop}
            paddingRight={body.paddingRight}
            paddingBottom={body.paddingBottom}
            paddingLeft={body.paddingLeft}
            {...props}
        />
    )
})
StyledDrawerV2Body.displayName = 'StyledDrawerV2Body'

export const StyledDrawerV2Footer = forwardRef<
    DrawerV2FooterRef,
    DrawerV2FooterProps
>((props, ref) => {
    const { footer } = useDrawerV2Tokens()
    return (
        <Block
            ref={ref}
            display="flex"
            alignItems="center"
            justifyContent="flex-end"
            flexShrink={0}
            gap={footer.gap}
            paddingTop={footer.paddingTop}
            paddingRight={footer.paddingRight}
            paddingBottom={footer.paddingBottom}
            paddingLeft={footer.paddingLeft}
            {...props}
        />
    )
})
StyledDrawerV2Footer.displayName = 'StyledDrawerV2Footer'
