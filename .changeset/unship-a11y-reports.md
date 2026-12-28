---
'@juspay/blend-design-system': patch
---

Stop publishing the handwritten accessibility reports (#1889). They made WCAG compliance claims that nothing checked against the code, and some were wrong. No component behaviour changes. If you imported one through `@juspay/blend-design-system/lib/components/<Name>/accessibility/...`, that path no longer exists.
