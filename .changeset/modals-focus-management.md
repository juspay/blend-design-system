---
'@juspay/blend-design-system': minor
---

Add focus management to `Modal` and `ModalV2`: focus moves into the dialog on open, Tab/Shift+Tab are contained with wrap at both ends, focus returns to the trigger element on close, and Escape dismisses only the topmost dialog in a stack instead of closing all of them. Both components accept a new optional `initialFocusRef` prop to choose the initially focused element. Mobile drawer variants are unchanged (vaul owns focus there).
