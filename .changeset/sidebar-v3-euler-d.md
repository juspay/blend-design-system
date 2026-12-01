---
'@juspay/blend-design-system': minor
---

Add SidebarV3 with the Euler D frame, an app-owned strip slot, built-in quick search (`search` prop, rendered with `TextInputV2`; `sidebarSearch` remains for a custom control), scoped navigation styling, and opt-in nested disclosure motion. Keep SidebarV2 available with its existing behavior.

Directory gains new public API: an `appearance` prop (`DirectoryAppearance`, with the `DirectoryColorMode` and `DirectoryConnectorMode` enums) an `ariaLabel` prop for its `<nav>` landmark (defaults to the localized `directory.a11y.navigation` message), and `DirectoryAppearance.collapseIconMotion` (`DirectoryMotion`), an opt-in for rails that animate their width: row icons render in a positioned overlay that slides between positions, and section headings and rail separators stay mounted (inert while hidden).

The appearance modes retain their previous string values at runtime. TypeScript callers using string literals for these newly introduced modes must switch to the exported enum members.

SidebarV2's collapsed hover preview now uses its own element ids and localized landmark labels (`navigation.a11y.navigation-menu-preview`, `navigation.a11y.directory-navigation-preview`), so hovering no longer creates duplicate ids or duplicate navigation landmarks.

SidebarV3 keeps navigation icons mounted through rail expansion and collapse, and animates section heading and separator layout with reduced-motion support.

`Block` gains a `gridTemplateRows` prop.
