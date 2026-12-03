# Changelog for v0.0.39-beta.5 (Beta)

> **Beta Release** - This is a pre-release version from the staging branch for testing purposes.

## 🚀 Features

- **i18n**: localize avatar, badge, card, slider, tag and group wrappers (#1863) ([e9ba925](https://github.com/juspay/blend-design-system/commit/e9ba925))
- **charts**: localize chart and stat card strings (#1858) ([3276f25](https://github.com/juspay/blend-design-system/commit/3276f25))
- **stepper**: localize Stepper and fix step announcement (#1860) ([81c7ac6](https://github.com/juspay/blend-design-system/commit/81c7ac6))
- **editor**: localize ChatInput, ChatInputV2, CodeBlock and code editors (#1861) ([3c14d24](https://github.com/juspay/blend-design-system/commit/3c14d24))
- **overlays**: localize Modal, Popover, Drawer, Alert, Snackbar, loaders (#1862) ([689a39c](https://github.com/juspay/blend-design-system/commit/689a39c))
- **inputs**: localize Inputs and InputsV2 strings (#1857) ([96998df](https://github.com/juspay/blend-design-system/commit/96998df))
- **navigation**: localize Sidebar, Topbar, Menu, Directory, Breadcrumb, Tabs (#1855) ([850be28](https://github.com/juspay/blend-design-system/commit/850be28))
- **data-table**: localize DataTable strings and date formatting (#1852) ([b5c85d9](https://github.com/juspay/blend-design-system/commit/b5c85d9))
- **select**: localize Select, MultiSelect and SingleSelect strings (#1854) ([0ed2583](https://github.com/juspay/blend-design-system/commit/0ed2583))
- **i18n**: localization support with Upload and date-picker migrations (#1834) ([93d4068](https://github.com/juspay/blend-design-system/commit/93d4068))
- **blend-native**: select menus, field help icons and TextInput dropdowns (#1835) ([9fb8d9a](https://github.com/juspay/blend-design-system/commit/9fb8d9a))

## 🐛 Bug Fixes

- **button**: localize the loading announcement (#1867) ([be09d6d](https://github.com/juspay/blend-design-system/commit/be09d6d))
- **charts**: format chart numbers and dates by provider locale (#1859) ([5044f22](https://github.com/juspay/blend-design-system/commit/5044f22))
- **data-table**: parse formatted numbers with the locale's separators (#1853) ([da48a6d](https://github.com/juspay/blend-design-system/commit/da48a6d))
- **time-picker**: localize AM/PM in trigger text and placeholder (#1864) ([d8deeb7](https://github.com/juspay/blend-design-system/commit/d8deeb7))
- **single-date-picker**: localize clear button label (#1856) ([4443288](https://github.com/juspay/blend-design-system/commit/4443288))
- **charts-v2**: prevent sankey module from being tree-shaken (#1849) ([6a5e6e2](https://github.com/juspay/blend-design-system/commit/6a5e6e2))
- **key-value-pair**: show tooltip on truncated keys in V1 and V2 (#1848) ([b042274](https://github.com/juspay/blend-design-system/commit/b042274))
- **security**: remediate rescan round-2 findings across backend, ascent, studio (#1847) ([e2c0187](https://github.com/juspay/blend-design-system/commit/e2c0187))
- **backend**: harden token replay, approval counting and jwt type checks (#1846) ([f8c02be](https://github.com/juspay/blend-design-system/commit/f8c02be))
- **data-table**: scope hover to direct cells for nested tables (#1844) ([d827ed2](https://github.com/juspay/blend-design-system/commit/d827ed2))
- **security**: cleanup batch for low-severity audit findings #4 #5 #7 #8 #9 (#1843) ([f8994cc](https://github.com/juspay/blend-design-system/commit/f8994cc))
- **ascent**: never inject unhighlighted snippet code as html (#1842) ([4d8bcc4](https://github.com/juspay/blend-design-system/commit/4d8bcc4))
- **studio**: block open redirects and lock demo mode out of production builds (#1841) ([4ee5b61](https://github.com/juspay/blend-design-system/commit/4ee5b61))
- **cli**: verify tokens server-side and trust only official api hosts (#1838) ([4b75383](https://github.com/juspay/blend-design-system/commit/4b75383))
- **blend**: escape csv formula payloads in all datatable export paths (#1837) ([c4f73a5](https://github.com/juspay/blend-design-system/commit/c4f73a5))
- **backend**: tenant isolation, lock integrity, approver validation, admin audit trail, /docs gating (PR-2, audit #16 #10 #13 #18) (#1840) ([7c87b72](https://github.com/juspay/blend-design-system/commit/7c87b72))
- **backend**: P0 security hotfix — auth refresh, JWT, publish approval (#1839) ([7926f91](https://github.com/juspay/blend-design-system/commit/7926f91))
- **i18n**: parse .ts files as TS, not TSX, in the audit script ([08e2e96](https://github.com/juspay/blend-design-system/commit/08e2e96))

## 📚 Documentation

- **ascent**: document localization per component and add message catalog (#1869) ([e731268](https://github.com/juspay/blend-design-system/commit/e731268))

## 🔧 Chores

- **release**: v0.0.39-beta.4 [BETA #4] (#1871) ([0b09de7](https://github.com/juspay/blend-design-system/commit/0b09de7))
- **i18n**: prune migrated entries from the i18n baseline (#1868) ([71bb7d7](https://github.com/juspay/blend-design-system/commit/71bb7d7))
- **i18n**: gate new hardcoded strings in the blend build (#1865) ([a47306e](https://github.com/juspay/blend-design-system/commit/a47306e))

---

**Release Date**: 2026-12-03
**Commit Range**: v0.0.39-beta.4..HEAD
**Total Changes**: 33 commits

## Beta Installation 

```bash
npm install @juspay/blend-design-system@beta
# or specific beta version
npm install @juspay/blend-design-system@0.0.39-beta.5
```

> **Note**: Beta versions are for testing only. Use stable versions in production.
