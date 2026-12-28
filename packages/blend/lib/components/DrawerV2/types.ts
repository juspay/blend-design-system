import type React from 'react'
import type { Drawer as VaulDrawer } from 'vaul'

export enum DrawerV2Variant {
    /** No Blend styling: every part is yours to style. The default. */
    HEADLESS = 'headless',
    /** Layout, colors and spacing come from the `DRAWERV2` tokens. */
    STYLED = 'styled',
}

/** @deprecated The root renders no element, so it has no ref. */
export type DrawerV2RootRef = unknown
export type DrawerV2RootProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Root
> & {
    /**
     * Who styles the drawer. `STYLED` applies the `DRAWERV2` tokens to every
     * part; a part's own `style` still wins.
     * @default DrawerV2Variant.HEADLESS
     */
    variant?: DrawerV2Variant
}

/** @deprecated The nested root renders no element, so it has no ref. */
export type DrawerV2NestedRootRef = unknown
export type DrawerV2NestedRootProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.NestedRoot
> & {
    /** Defaults to the variant of the drawer it is nested in. */
    variant?: DrawerV2Variant
}

export type DrawerV2TriggerRef = React.ComponentRef<typeof VaulDrawer.Trigger>
export type DrawerV2TriggerProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Trigger
>

/** @deprecated The portal renders no element, so it has no ref. */
export type DrawerV2PortalRef = unknown
export type DrawerV2PortalProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Portal
>

export type DrawerV2OverlayRef = React.ElementRef<typeof VaulDrawer.Overlay>
export type DrawerV2OverlayProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Overlay
>

export type DrawerV2ContentRef = React.ComponentRef<typeof VaulDrawer.Content>
export type DrawerV2ContentProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Content
> & {
    /**
     * Drag handle on top and bottom drawers. Styled variant only; turn it off
     * to place your own `DrawerV2Handle`.
     * @default true
     */
    showHandle?: boolean
}

export type DrawerV2HandleRef = React.ComponentRef<typeof VaulDrawer.Handle>
export type DrawerV2HandleProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Handle
>

export type DrawerV2TitleRef = React.ComponentRef<typeof VaulDrawer.Title>
export type DrawerV2TitleProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Title
>

export type DrawerV2DescriptionRef = React.ComponentRef<
    typeof VaulDrawer.Description
>
export type DrawerV2DescriptionProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Description
>

export type DrawerV2CloseRef = React.ComponentRef<typeof VaulDrawer.Close>
export type DrawerV2CloseProps = React.ComponentPropsWithoutRef<
    typeof VaulDrawer.Close
>

export type DrawerV2HeaderRef = HTMLDivElement
export type DrawerV2HeaderProps = React.HTMLAttributes<HTMLDivElement>

export type DrawerV2BodyRef = HTMLDivElement
export type DrawerV2BodyProps = React.HTMLAttributes<HTMLDivElement>

export type DrawerV2FooterRef = HTMLDivElement
export type DrawerV2FooterProps = React.HTMLAttributes<HTMLDivElement>
