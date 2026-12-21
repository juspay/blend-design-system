# Changelog for v0.0.39

> **Stable Release** - This version is production-ready and recommended for general use.

## 🚀 Features

- add focus management to Modal and ModalV2 (#1878) (#1902) ([7aaf442](https://github.com/juspay/blend-design-system/commit/7aaf442))
- **blend-native**: web data attributes for display components and select state ([537d495](https://github.com/juspay/blend-design-system/commit/537d495))
- **blend-native**: data attributes for menu trigger, select actions and rows ([a1d0d41](https://github.com/juspay/blend-design-system/commit/a1d0d41))
- **blend-native**: let Modal take extra data attributes for its surface and title ([c01155d](https://github.com/juspay/blend-design-system/commit/c01155d))
- **blend-native**: match web Blend's data attributes on react-native-web ([4ce40ac](https://github.com/juspay/blend-design-system/commit/4ce40ac))
- **sidebar**: add Euler D SidebarV3 on top of dev (#1845) ([0ff0d4f](https://github.com/juspay/blend-design-system/commit/0ff0d4f))
- **mcp**: v3.0.0 — V2 component coverage, deprecations, theming tools (#1899) ([872468e](https://github.com/juspay/blend-design-system/commit/872468e))
- **timeline**: add hover, select and focus states to timeline blocks (#1876) ([0546bd4](https://github.com/juspay/blend-design-system/commit/0546bd4))
- add Figma Code Connect for 1512 Phosphor Icons (#1877) ([33293b0](https://github.com/juspay/blend-design-system/commit/33293b0))
- **code-connect**: migrate Figma Code Connect to V2 components (#1866) ([f5a9e67](https://github.com/juspay/blend-design-system/commit/f5a9e67))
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
- added native avtar group and split tag (#1814) ([f91aafd](https://github.com/juspay/blend-design-system/commit/f91aafd))
- add renderDay and onVisibleMonthsChange to date pickers (#1807) ([f59d63a](https://github.com/juspay/blend-design-system/commit/f59d63a))
- add optional overlay.backdropFilter token (#1802) ([8df3483](https://github.com/juspay/blend-design-system/commit/8df3483))
- **blend-native**: match web Sidebar's data attributes, headers and landmark (#1799) ([1877956](https://github.com/juspay/blend-design-system/commit/1877956))
- **blend-native**: add native BottomNavigation component (#1795) ([e4c7004](https://github.com/juspay/blend-design-system/commit/e4c7004))
- **blend-native**: add native Stepper component ([5d0d377](https://github.com/juspay/blend-design-system/commit/5d0d377))
- **blend-native**: add native Sidebar component and SideDrawer primi… (#1786) ([2e50b13](https://github.com/juspay/blend-design-system/commit/2e50b13))
- **text-input-v2**: add built-in passwordToggle with themed tokens (#1776) ([9eccbc8](https://github.com/juspay/blend-design-system/commit/9eccbc8))

## 🐛 Bug Fixes

- **release**: stop skipping CI on release PRs so required checks run (#1918) ([f8fb255](https://github.com/juspay/blend-design-system/commit/f8fb255))
- **datatable**: handle plain array cell values (#1915) ([30f91f0](https://github.com/juspay/blend-design-system/commit/30f91f0))
- **blend-native**: match web SingleSelectV2's menu in SingleSelect (#1909) ([ccfc29b](https://github.com/juspay/blend-design-system/commit/ccfc29b))
- **build**: externalize styled-components peer dependency (#1879) (#1897) ([086d648](https://github.com/juspay/blend-design-system/commit/086d648))
- **ci**: resolve all zizmor findings in GitHub Actions workflows (#1903) ([77742ed](https://github.com/juspay/blend-design-system/commit/77742ed))
- **build**: externalize react-dom so the bundle works on react 18 (#1282) (#1875) ([ac26770](https://github.com/juspay/blend-design-system/commit/ac26770))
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
- **security**: close scan findings and bundle DOMPurify 3.4.17 (#1831) ([c4f351b](https://github.com/juspay/blend-design-system/commit/c4f351b))
- fixing beta release tag permission (#1826) ([d520fee](https://github.com/juspay/blend-design-system/commit/d520fee))
- **security**: move Node 20/22 runtimes and CI to patched Node 24 (#1812) ([6b7454e](https://github.com/juspay/blend-design-system/commit/6b7454e))
- maxRangeDays counts N calendar days, honour 0 ([5bdcc01](https://github.com/juspay/blend-design-system/commit/5bdcc01))
- fixing preset detection (#1793) ([e0b475f](https://github.com/juspay/blend-design-system/commit/e0b475f))
- **blend-native**: centre the collapsed Sidebar rail's toggle and icons ([21d618c](https://github.com/juspay/blend-design-system/commit/21d618c))
- **datatable**: implement spring physics conversion in useRowFlip (#1798) ([31c8f38](https://github.com/juspay/blend-design-system/commit/31c8f38))
- **blend-native**: keep SideDrawer mounted so the enter animation runs (#1796) ([3f70a30](https://github.com/juspay/blend-design-system/commit/3f70a30))
- fixing race condition ([984d885](https://github.com/juspay/blend-design-system/commit/984d885))
- fixing today disable past dates ([4e76645](https://github.com/juspay/blend-design-system/commit/4e76645))
- **menu**: shade items on radix highlight, not css :hover (#1782) ([ca8d13a](https://github.com/juspay/blend-design-system/commit/ca8d13a))
- **directory**: stop virtualized active guide at the on-path elbow (#1784) ([4c89e2d](https://github.com/juspay/blend-design-system/commit/4c89e2d))
- **blend-native**: center OTP input digits on web ([ac5b09b](https://github.com/juspay/blend-design-system/commit/ac5b09b))

## 📚 Documentation

- **ascent**: document localization per component and add message catalog (#1869) ([e731268](https://github.com/juspay/blend-design-system/commit/e731268))

## 🧪 Tests

- enforce coverage floors via vitest thresholds, remove dead Codecov (#1886) (#1898) ([4b21f99](https://github.com/juspay/blend-design-system/commit/4b21f99))

## 👷 CI/CD

- **release**: push release branch and link a prefilled PR instead of b… (#1913) ([113f693](https://github.com/juspay/blend-design-system/commit/113f693))

## 🔧 Chores

- **release**: v0.0.39-beta.6 [BETA #6] (#1917) ([dc73d59](https://github.com/juspay/blend-design-system/commit/dc73d59))
- **native**: bump blend-native to 0.0.2-beta.1 (#1912) ([d27f8d8](https://github.com/juspay/blend-design-system/commit/d27f8d8))
- **release**: v0.0.39-beta.5 [BETA #5] (#1905) ([786bb49](https://github.com/juspay/blend-design-system/commit/786bb49))
- apply quick wins from audit (#1892) (#1895) ([cadaee1](https://github.com/juspay/blend-design-system/commit/cadaee1))
- **mcp**: bump blend-ui-mcp to 3.0.1 (#1900) ([f1608c3](https://github.com/juspay/blend-design-system/commit/f1608c3))
- **release**: v0.0.39-beta.4 [BETA #4] (#1871) ([0b09de7](https://github.com/juspay/blend-design-system/commit/0b09de7))
- **i18n**: prune migrated entries from the i18n baseline (#1868) ([71bb7d7](https://github.com/juspay/blend-design-system/commit/71bb7d7))
- **i18n**: gate new hardcoded strings in the blend build (#1865) ([a47306e](https://github.com/juspay/blend-design-system/commit/a47306e))
- **release**: v0.0.39-beta.3 [BETA #3] (#1833) ([b4c7ecf](https://github.com/juspay/blend-design-system/commit/b4c7ecf))
- **release**: v0.0.39-beta.2 [BETA #2] (#1828) ([e28dc97](https://github.com/juspay/blend-design-system/commit/e28dc97))
- dev to staging (#1827) ([da2a6e9](https://github.com/juspay/blend-design-system/commit/da2a6e9))
- overrides for grpc (#1820) ([c1c00b0](https://github.com/juspay/blend-design-system/commit/c1c00b0))
- **release**: v0.0.39-beta.1 [BETA #1] (#1809) ([4cc479d](https://github.com/juspay/blend-design-system/commit/4cc479d))
- **blend-native**: bump to 0.0.2-beta.0, peer >=0.0.39-beta.0 (#1806) ([f01e979](https://github.com/juspay/blend-design-system/commit/f01e979))
- **blend-native**: raise peer floor to >=0.0.39-beta.0 ([7e086e2](https://github.com/juspay/blend-design-system/commit/7e086e2))
- **release**: v0.0.39-beta.0 [BETA #0] (#1804) ([53b7e63](https://github.com/juspay/blend-design-system/commit/53b7e63))
- **blend-native**: bump to 0.1.0-beta.1 (#1791) ([899984a](https://github.com/juspay/blend-design-system/commit/899984a))
- **release**: v0.0.38 [STABLE] ([f3e5610](https://github.com/juspay/blend-design-system/commit/f3e5610))

---

**Release Date**: 2026-12-21
**Commit Range**: v0.0.38..HEAD
**Total Changes**: 87 commits

## Installation

```bash
npm install @juspay/blend-design-system@latest
# or specific version
npm install @juspay/blend-design-system@0.0.39
```

---

**Promoted from:** `0.0.39-beta.6` (beta iteration #6)
