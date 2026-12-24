import type { CSSObject } from 'styled-components'
import type { BreakpointType } from '../../breakpoints/breakPoints'

/** Screen edge the drawer is attached to. Matches vaul's `direction`. */
export type DrawerV2Direction = 'top' | 'bottom' | 'left' | 'right'

type DrawerV2TextTokens = {
    color: CSSObject['color']
    fontSize: CSSObject['fontSize']
    fontWeight: CSSObject['fontWeight']
    lineHeight: CSSObject['lineHeight']
}

type DrawerV2PaddingTokens = {
    paddingTop: CSSObject['paddingTop']
    paddingRight: CSSObject['paddingRight']
    paddingBottom: CSSObject['paddingBottom']
    paddingLeft: CSSObject['paddingLeft']
}

/**
 * Tokens for `DrawerV2` with `variant={DrawerV2Variant.STYLED}`. The headless
 * variant does not read them.
 *
 * Pattern: [target].CSSProp.[direction]
 */
export type DrawerV2TokensType = {
    overlay: {
        backgroundColor: CSSObject['backgroundColor']
        backdropFilter: CSSObject['backdropFilter']
        /**
         * Keep equal to `content.zIndex`, so that DOM order stacks a nested
         * drawer's overlay above its parent's panel. Below Blend's menus,
         * popovers and modals (101), so that they open above the drawer, and no
         * lower than the V1 Drawer panel (100), so that it does not hide one
         * opened from it.
         */
        zIndex: CSSObject['zIndex']
    }
    content: {
        backgroundColor: CSSObject['backgroundColor']
        boxShadow: CSSObject['boxShadow']
        border: CSSObject['border']
        zIndex: CSSObject['zIndex']
        /** Gap between the panel and the screen edges it touches. */
        offset: { [key in DrawerV2Direction]: CSSObject['inset'] }
        borderRadius: { [key in DrawerV2Direction]: CSSObject['borderRadius'] }
        /** Left and right drawers. */
        width: CSSObject['width']
        maxWidth: CSSObject['maxWidth']
        /** Top and bottom drawers. */
        maxHeight: CSSObject['maxHeight']
        /** Size cap along the drag axis when the drawer has snap points. */
        snapPointMaxSize: CSSObject['maxHeight']
    }
    handle: {
        backgroundColor: CSSObject['backgroundColor']
        borderRadius: CSSObject['borderRadius']
        width: CSSObject['width']
        height: CSSObject['height']
        marginTop: CSSObject['marginTop']
        marginBottom: CSSObject['marginBottom']
    }
    header: DrawerV2PaddingTokens & {
        gap: CSSObject['gap']
        title: DrawerV2TextTokens
        description: DrawerV2TextTokens
    }
    body: DrawerV2PaddingTokens & {
        color: CSSObject['color']
    }
    footer: DrawerV2PaddingTokens & {
        gap: CSSObject['gap']
    }
}

export type ResponsiveDrawerV2Tokens = {
    [key in keyof BreakpointType]: DrawerV2TokensType
}
