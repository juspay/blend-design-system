---
'@juspay/blend-design-system': minor
---

`DrawerV2` can now be themed. Pass `variant={DrawerV2Variant.STYLED}` and every part takes its layout, colors and spacing from the new `DRAWERV2` token slot (light and dark, responsive, and resolvable by Token Studio). The default stays `HEADLESS`, which renders exactly as before, so existing drawers are unaffected. Also adds `DrawerV2Handle` and a `showHandle` prop on `DrawerV2Content`.

`DrawerV2`, `DrawerV2NestedRoot` and `DrawerV2Portal` no longer accept a `ref`. They render no element and always discarded it, so passing one is now a type error instead of a silent no-op; the matching `*Ref` types are deprecated.

Fix the mobile `ModalV2` sheet in apps without Tailwind: it was positioned with utility classes the library does not ship, so it rendered in the page flow with no backdrop. The sheet also now slides fully off screen when it opens and closes, instead of stopping 16px short, and menus, selects and popovers opened inside it are no longer hidden behind it. (#1888)
