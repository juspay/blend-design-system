---
'@juspay/blend-design-system': minor
---

Add focus management to `Modal` and `ModalV2`: focus moves into the dialog on open, Tab/Shift+Tab are contained with wrap at both ends, focus returns to the trigger element on close, and Escape dismisses only the topmost dialog in a stack instead of closing all of them. Both components accept a new optional `initialFocusRef` prop to choose the initially focused element. Mobile drawer variants are unchanged (vaul owns focus there).

Behavior notes for consumers:

- Focus now moves into the dialog as soon as it opens (the first tabbable element, or the element in `initialFocusRef`). Tests that open a modal and press Tab expecting focus to stay on the trigger will need updating.
- Escape is now `preventDefault`ed by the topmost modal before its `onClose` runs, so keydown handlers further out no longer see Escape from a stacked modal.
