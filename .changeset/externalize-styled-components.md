---
'@juspay/blend-design-system': minor
---

`styled-components` is no longer bundled into `dist/main.js`. Blend now imports your app's own copy, which fixes the "several instances of styled-components" warning, double style injection, and server-side rendering not capturing Blend's styles. `styled-components@^6` has always been a required peer dependency: if your package manager does not install peer dependencies automatically (for example Yarn 1), install it yourself with `yarn add styled-components@^6`.
