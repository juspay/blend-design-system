'use client'

import { forwardRef, useMemo } from 'react'
import type { ForwardRefExoticComponent, RefAttributes } from 'react'
import { Drawer as VaulDrawer } from 'vaul'
import { DrawerV2Context, useDrawerV2Context } from './context'
import {
    StyledDrawerV2Body,
    StyledDrawerV2Content,
    StyledDrawerV2Description,
    StyledDrawerV2Footer,
    StyledDrawerV2Handle,
    StyledDrawerV2Header,
    StyledDrawerV2Overlay,
    StyledDrawerV2Title,
} from './StyledDrawerV2'
import { DrawerV2Variant } from './types'
import type {
    DrawerV2BodyProps,
    DrawerV2BodyRef,
    DrawerV2CloseProps,
    DrawerV2CloseRef,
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
    DrawerV2NestedRootProps,
    DrawerV2OverlayProps,
    DrawerV2OverlayRef,
    DrawerV2PortalProps,
    DrawerV2RootProps,
    DrawerV2TitleProps,
    DrawerV2TitleRef,
    DrawerV2TriggerProps,
    DrawerV2TriggerRef,
} from './types'

const useIsStyled = () =>
    useDrawerV2Context().variant === DrawerV2Variant.STYLED

const useRootContext = (
    variant: DrawerV2Variant,
    { direction = 'bottom', snapPoints }: DrawerV2RootProps
) => {
    const hasSnapPoints = Boolean(snapPoints?.length)
    return useMemo(
        () => ({ variant, direction, hasSnapPoints }),
        [variant, direction, hasSnapPoints]
    )
}

// The roots and the portal render no element of their own, so they take no ref.
const DrawerV2 = ({
    variant = DrawerV2Variant.HEADLESS,
    ...props
}: DrawerV2RootProps) => (
    <DrawerV2Context.Provider value={useRootContext(variant, props)}>
        <VaulDrawer.Root {...props} />
    </DrawerV2Context.Provider>
)
DrawerV2.displayName = 'DrawerV2'

export const DrawerV2NestedRoot = ({
    variant,
    ...props
}: DrawerV2NestedRootProps) => {
    const parent = useDrawerV2Context()
    return (
        <DrawerV2Context.Provider
            value={useRootContext(variant ?? parent.variant, props)}
        >
            <VaulDrawer.NestedRoot {...props} />
        </DrawerV2Context.Provider>
    )
}
DrawerV2NestedRoot.displayName = 'DrawerV2NestedRoot'

export const DrawerV2Trigger: ForwardRefExoticComponent<
    DrawerV2TriggerProps & RefAttributes<DrawerV2TriggerRef>
> = forwardRef<DrawerV2TriggerRef, DrawerV2TriggerProps>(
    ({ ...props }, ref) => {
        return <VaulDrawer.Trigger ref={ref} {...props} />
    }
)
DrawerV2Trigger.displayName = 'DrawerV2Trigger'

export const DrawerV2Portal = (props: DrawerV2PortalProps) => (
    <VaulDrawer.Portal {...props} />
)
DrawerV2Portal.displayName = 'DrawerV2Portal'

export const DrawerV2Overlay: ForwardRefExoticComponent<
    DrawerV2OverlayProps & RefAttributes<DrawerV2OverlayRef>
> = forwardRef<DrawerV2OverlayRef, DrawerV2OverlayProps>(
    ({ ...props }, ref) => {
        const Part = useIsStyled() ? StyledDrawerV2Overlay : VaulDrawer.Overlay
        return <Part ref={ref} {...props} />
    }
)
DrawerV2Overlay.displayName = 'DrawerV2Overlay'

export const DrawerV2Content: ForwardRefExoticComponent<
    DrawerV2ContentProps & RefAttributes<DrawerV2ContentRef>
> = forwardRef<DrawerV2ContentRef, DrawerV2ContentProps>(
    ({ showHandle, ...props }, ref) => {
        if (useIsStyled()) {
            return (
                <StyledDrawerV2Content
                    ref={ref}
                    showHandle={showHandle}
                    {...props}
                />
            )
        }
        return <VaulDrawer.Content ref={ref} {...props} />
    }
)
DrawerV2Content.displayName = 'DrawerV2Content'

export const DrawerV2Handle: ForwardRefExoticComponent<
    DrawerV2HandleProps & RefAttributes<DrawerV2HandleRef>
> = forwardRef<DrawerV2HandleRef, DrawerV2HandleProps>(({ ...props }, ref) => {
    const Part = useIsStyled() ? StyledDrawerV2Handle : VaulDrawer.Handle
    return <Part ref={ref} {...props} />
})
DrawerV2Handle.displayName = 'DrawerV2Handle'

export const DrawerV2Title: ForwardRefExoticComponent<
    DrawerV2TitleProps & RefAttributes<DrawerV2TitleRef>
> = forwardRef<DrawerV2TitleRef, DrawerV2TitleProps>(({ ...props }, ref) => {
    const Part = useIsStyled() ? StyledDrawerV2Title : VaulDrawer.Title
    return <Part ref={ref} {...props} />
})
DrawerV2Title.displayName = 'DrawerV2Title'

export const DrawerV2Description: ForwardRefExoticComponent<
    DrawerV2DescriptionProps & RefAttributes<DrawerV2DescriptionRef>
> = forwardRef<DrawerV2DescriptionRef, DrawerV2DescriptionProps>(
    ({ ...props }, ref) => {
        const Part = useIsStyled()
            ? StyledDrawerV2Description
            : VaulDrawer.Description
        return <Part ref={ref} {...props} />
    }
)
DrawerV2Description.displayName = 'DrawerV2Description'

export const DrawerV2Close: ForwardRefExoticComponent<
    DrawerV2CloseProps & RefAttributes<DrawerV2CloseRef>
> = forwardRef<DrawerV2CloseRef, DrawerV2CloseProps>(({ ...props }, ref) => {
    return <VaulDrawer.Close ref={ref} {...props} />
})
DrawerV2Close.displayName = 'DrawerV2Close'

export const DrawerV2Header = forwardRef<
    DrawerV2HeaderRef,
    DrawerV2HeaderProps
>(({ ...props }, ref) => {
    const Part = useIsStyled() ? StyledDrawerV2Header : 'div'
    return <Part ref={ref} {...props} />
})
DrawerV2Header.displayName = 'DrawerV2Header'

export const DrawerV2Body = forwardRef<DrawerV2BodyRef, DrawerV2BodyProps>(
    ({ ...props }, ref) => {
        const Part = useIsStyled() ? StyledDrawerV2Body : 'div'
        return <Part ref={ref} {...props} />
    }
)
DrawerV2Body.displayName = 'DrawerV2Body'

export const DrawerV2Footer = forwardRef<
    DrawerV2FooterRef,
    DrawerV2FooterProps
>(({ ...props }, ref) => {
    const Part = useIsStyled() ? StyledDrawerV2Footer : 'div'
    return <Part ref={ref} {...props} />
})
DrawerV2Footer.displayName = 'DrawerV2Footer'

export default DrawerV2
