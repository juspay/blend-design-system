---
'@juspay/blend-design-system': patch
---

Fix the page jumping to the top when a select or V1 `Menu` opens while the window is scrolled (#1884). On `SingleSelectV2` the jump could also select an option from the click that opened the list. The page behind an open dropdown no longer goes blank below or beside the visible area, closing a select inside a fullscreen chart keeps the page behind it locked, and inline styles your app sets on `<html>` or `<body>` are restored when the dropdown closes. In a ShadowRoot, the sidebar is clickable again after a dropdown closes.
