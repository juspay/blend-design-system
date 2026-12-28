---
'@juspay/blend-design-system': patch
---

Fix the style handling shared by all primitives (#1883). `LinkButton` now renders its background, alignment, min/max width, focus ring and disabled styles, which were being dropped. Hover, focus and disabled styles no longer reset properties they do not set, so borders and shadows survive those states. Zero values such as `padding={0}` and `flexShrink={0}` are applied instead of ignored (the `EmptyState` title loses the browser's default heading margin), style props no longer reach the DOM as attributes, and `Text` forwards its ref on React 18.
