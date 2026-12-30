# Changelog for v0.0.40-beta.0 (Beta)

> **Beta Release** - This is a pre-release version from the staging branch for testing purposes.

## 🚀 Features

- **site**: rebuild as a playground for every V1 and V2 component (#1944) ([258c68e](https://github.com/juspay/blend-design-system/commit/258c68e))

## 🐛 Bug Fixes

- **i18n**: format picker and table dates via formatterCache (#1890) (#1943) ([3054ed4](https://github.com/juspay/blend-design-system/commit/3054ed4))
- **drawerv2**: add opt-in DRAWERV2 tokens, fix mobile ModalV2 (#1888) (#1942) ([aa99583](https://github.com/juspay/blend-design-system/commit/aa99583))
- **primitives**: share one style system across all six primitives (#1883) (#1937) ([f1b2217](https://github.com/juspay/blend-design-system/commit/f1b2217))
- **inputs**: skip slot width updates when the width is unchanged (#1939) ([a83fcc2](https://github.com/juspay/blend-design-system/commit/a83fcc2))
- **security**: restrict cli-token to sessions, bind cli refresh to device (#1936) ([a36d18c](https://github.com/juspay/blend-design-system/commit/a36d18c))
- **security**: resolve the six findings from the backend scan (#1935) ([87a8c03](https://github.com/juspay/blend-design-system/commit/87a8c03))
- **daterangepicker**: apply calendar rules to typed dates and times (#1927) ([60f49be](https://github.com/juspay/blend-design-system/commit/60f49be))
- **a11y**: name and describe V2 inputs, fix alert live regions (#1889) (#1934) ([654d7e7](https://github.com/juspay/blend-design-system/commit/654d7e7))
- **tokens**: resolve V2 slots with V2 factories in the token engine (#1933) ([a60c5c6](https://github.com/juspay/blend-design-system/commit/a60c5c6))
- **radio**: forward value to the native input (#1929) ([1469754](https://github.com/juspay/blend-design-system/commit/1469754))
- **switch**: restore uncontrolled mode and always expose aria-checked (#1928) ([1ede571](https://github.com/juspay/blend-design-system/commit/1ede571))
- **a11y**: unify V2 selects on the APG combobox/listbox contract (#1907) ([48b0093](https://github.com/juspay/blend-design-system/commit/48b0093))

## ⚡ Performance Improvements

- **data-table**: replace 4.25 MB pivot illustration PNG with 7 KB WebP (#1941) ([7604a15](https://github.com/juspay/blend-design-system/commit/7604a15))

## ♻️ Code Refactoring

- **tokens**: derive ThemeContext default from initTokens (#1932) ([e87d0b2](https://github.com/juspay/blend-design-system/commit/e87d0b2))

## 📚 Documentation

- **release**: one release guide for beta and stable releases (#1923) ([db58ff5](https://github.com/juspay/blend-design-system/commit/db58ff5))

## 🧪 Tests

- revive V1 suites skipped in #972 and resolve stray it.skip (#1930) ([a33c3de](https://github.com/juspay/blend-design-system/commit/a33c3de))

## 👷 CI/CD

- **blend**: ratchet skipped, todo and focused tests (#1931) ([145e874](https://github.com/juspay/blend-design-system/commit/145e874))
- **preview**: treat an existing pkg.pr.new preview as success (#1924) ([d0dcb77](https://github.com/juspay/blend-design-system/commit/d0dcb77))

## 🔧 Chores

- **release**: v0.0.39 [STABLE] ([c84959c](https://github.com/juspay/blend-design-system/commit/c84959c))

---

**Release Date**: 2026-12-28
**Commit Range**: v0.0.39..HEAD
**Total Changes**: 20 commits

## Beta Installation

```bash
npm install @juspay/blend-design-system@beta
# or specific beta version
npm install @juspay/blend-design-system@0.0.40-beta.0
```

> **Note**: Beta versions are for testing only. Use stable versions in production.
