---
'@juspay/blend-design-system': patch
---

Harden the `/tokens` entry against prototype pollution. `resolveBrandTokens`, `buildBrandFoundation` and `resolveWithInheritance` now ignore `__proto__`, `prototype` and `constructor` keys in a brand config, and `validateBrandConfig` reports them as errors. Output for every other config is unchanged.
