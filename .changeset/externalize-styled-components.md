---
'@juspay/blend-design-system': minor
---

`styled-components` is no longer bundled into `dist/main.js`. Blend now imports your app's own copy, which fixes the "several instances of styled-components" warning, double style injection, and server-side rendering not capturing Blend's styles. Check your setup before upgrading:

- **Requires styled-components v6.** Apps still on styled-components v5 must upgrade to v6 before taking this release. Blend now imports `styled` by name, which v5 does not export, so on v5 the app fails when it loads rather than at install time. Previously Blend worked on v5 only because it carried its own v6 copy.
- **Install the peer if your package manager doesn't.** `styled-components@^6` has always been a required peer dependency. If your package manager does not install peer dependencies automatically (for example Yarn 1, or npm with `--legacy-peer-deps`), install it yourself with `yarn add styled-components@^6`.
- **Your styled-components configuration now applies to Blend.** A `StyleSheetManager` in your app (for example a Shadow DOM `target` or stylis plugins such as RTL) now also affects Blend's components.
