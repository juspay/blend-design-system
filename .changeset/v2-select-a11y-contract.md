---
'@juspay/blend-design-system': minor
---

Fix the accessibility contract of the V2 select dropdowns (`SingleSelectV2`, `MultiSelectV2`) so screen readers and testing queries see an APG combobox/listbox instead of a Radix menu.

- The trigger now renders as a `combobox` with `aria-haspopup="listbox"` (previously a `button` opening a `menu`), and the popup options wrapper carries `role="listbox"` + the id the trigger's `aria-controls` points at. Multi-select popups also set `aria-multiselectable="true"`.
- Dropdowns that contain submenus keep the menu contract: the trigger announces `aria-haspopup="menu"` and every row renders as a `menuitem` instead of an `option`. The dropdown's mode is derived from the items themselves.
- The search box, select-all row and footer are no longer children of the listbox/menu wrapper (`aria-required-children`), so open popups pass axe. The wrapper renders in every state (skeleton, empty, loading) so `aria-controls` always resolves.
- In listbox mode, multi-select rows announce `aria-selected` and render a purely decorative check indicator — no focusable checkbox nested inside the option (`nested-interactive`). The select-all control now announces itself as a `checkbox` row rather than a `menuitem`; in the dropdown it stays in the menu's arrow-key focus order (ArrowUp from the first option).
- `SingleSelectV2` and `MultiSelectV2` accept a `popupRole` override on their trigger components for custom trigger compositions.
- `SelectListV2`/`MultiSelectListV2` keyboard navigation now seeds the active row from the first selected option and follows newly selected values (deselecting never moves it). `aria-activedescendant` is only emitted while the listbox has focus, and focusing it scrolls a virtualized active row into view, so the reference always resolves.
- Triggers without a rendered label are named from the `label` text, then the placeholder: this covers the no-container variant, small-screen LG, and a standalone `SingleSelectV2Trigger`/`MultiSelectV2Trigger`. The mobile drawer triggers keep the Drawer's `aria-haspopup="dialog"` and `aria-controls`.
- `DataTable` grid keyboard navigation ignores keys from portaled popups (dropdowns, menus, drawers opened from a cell) and from inline listboxes, so arrow keys and Enter in a V2 select rendered inside a cell no longer move the table's focused cell and close the dropdown.
- `Block` no longer leaks `outlineColor`/`outlineWidth`/`outlineStyle`/`outlineOffset` to the DOM as invalid attributes.

Consumer query migration: `getByRole('button', ...)` for the trigger becomes `getByRole('combobox', ...)`, `getByRole('menu', ...)` becomes `getByRole('listbox', ...)` for flat dropdowns, and flat-dropdown rows queried as `menuitem` become `option`. Dropdowns with submenus keep `menu`/`menuitem`, and their submenu-parent rows change from `option` to `menuitem`. The select-all row changes from `menuitem` to `checkbox`. Known gap: roving focus in virtualized lists can still land on an unmounted row while scrolling (tracked in #1906).
