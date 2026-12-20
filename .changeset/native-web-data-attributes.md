---
'blend-native': minor
---

On react-native-web, components now render the same `data-*` attributes as their web Blend counterparts, so selectors and test automation written against web Blend keep matching when a screen moves to blend-native. Nothing changes on iOS/Android.

- `Button` / `LinkButton` / `IconButton` (ButtonV2): `data-button`, `data-status` (`enabled`/`disabled`/`loading`), `data-id` on the text, `data-element="leading-icon"`/`"trailing-icon"` on slots, `data-status="loading"` on the loader. `ButtonGroup` / `TagGroup`: `data-button-group*` / `data-tag-group*`.
- `Tag` (TagV2): `data-tag`, `data-id`, `data-element="left-slot"`/`"right-slot"`.
- `TextInput`, `TextArea`, `NumberInput`, `OTPInput`, `SearchInput` (InputsV2): root `data-textinput`/`data-textarea`/`data-numberinput`/`data-otpinput`/`data-searchinput` with `data-status`; label row `input-label`/`required-icon`/`input-sublabel`/`icon`; footer `form-error`/`hint-text`; slots, unit, stepper and OTP cells.
- `Checkbox`, `Switch`, `Radio` (SelectorV2): `data-checkbox`/`data-switch`/`data-radio`, `data-state`, `*-label` / `*-description` elements, `slot-icon`.
- `SingleSelect` / `MultiSelect` (SingleSelectV2 / MultiSelectV2): root, trigger (`single-select-button`/`multi-select-button`, `placeholder`, `selection-tag`, `clear-button`, `chevron-icon`), labels and footer, `data-dropdown`, `menu-content`, `menu-group-label`, select-all row, and SelectItemV2 rows (`select-item`/`select-item-v2-multi` with `data-numeric`, `data-state`, `data-id`, label, sub-label and checkmark).
- `Menu` (MenuV2): `data-menu`/`data-dropdown` on the panel and MenuV2Item / MenuV2SubMenu rows (`menu-item` with `data-id`, `data-status`, `data-numeric`, `data-state`; `menu-item-checkmark`, `chevron-icon`).
- `Tabs` (TabsV2): `data-tabs`, `tabs-list`, triggers with `data-id`/`data-status` and Radix's `data-state="active"`/`"inactive"`, `content`.
- `Modal` (ModalV2): `data-modal`, `header`, `header-subtitle`, `body`, `footer`. `Tooltip`: `data-tooltip`, `tooltip-text`. `Alert`, `Snackbar`, `Card`, `Spinner`: their web root and element attributes.
- `KeyValuePair` (KeyValuePairV2): `data-keyvaluepair`, `key` / `value` with their text as `data-id` (`"value"` with no value text), `key-slot`, `value-left-slot`, `value-right-slot`.
- `StatCard` (StatCardV2): `statcard-header`, `statcard-data`, `statcard-delta` with `change-arrow` and `data-status="increase"`/`"decrease"`, `statcard-subtitle`, `title-icon`, `action-icon`.
- `Accordion` / `AccordionItem` (AccordionV2): `data-accordion="accordion-v2"`; `accordion-item` with `data-id`/`data-status` and Radix's `data-state`/`data-orientation`; the trigger's `data-state`/`data-orientation`/`data-type`; `accordion-item-header`, `chevron-icon`, `leading-icon`/`trailing-icon`.
- `Breadcrumb` (BreadcrumbV2): `data-breadcrumb` with `data-status` (`enabled-selected` while items fold into the menu), `breadcrumb-item`, `breadcrumb-icon`.
- `Popover` (PopoverV2): `data-popover` on the panel or sheet, `popover-header`, `popover-description`, `popover-footer`.
- `Avatar` (AvatarV2): `data-avatar`, `data-variant`, `data-shape`, `data-status`, image / fallback / indicator markers, `data-avatar-wrapper` and the `leading-slot`/`trailing-slot` boxes (web only, so native layout is unchanged).
- `Badge`: `data-badge="pill"`/`"dot"`, `data-content`, the text's `data-id`, `data-badge-wrapper`/`data-circular`. `SplitTag`: `data-split-tag` and `primary-tag`/`secondary-tag` with `data-status`/`data-id`. `Upload` (UploadV2): `data-upload`, `data-status` and the limits `data-id` (`maxFiles-<n> & maxSize-<MB>Mb`) on the drop zone.
- `SingleSelect`'s trigger now carries Radix's `data-state="open"`/`"closed"`.

`Button` takes a `dataSet` and merges it with its own `data-button` / `data-status` (its keys win), so the `Menu` trigger gets `data-element="menu-trigger"` and MultiSelect's action buttons `data-button-for` / `data-dynamic-button` / `data-batch-value` as on web. Select rows add `data-value` while the caller controls `search.searchText`, as web's SelectItemV2 does.

`Tag` and `StatCard` take a `dataSet` for their root (web spreads its rest props there): a Tag's keys win over its `data-tag`, so `SplitTag` sets its sides' attributes through it, and a StatCard gets e.g. `data-statcard` from its caller.

`Modal` takes `dataSet` (merged onto the surface) and `titleDataSet` (merged onto the title text) for extra attributes a screen kept from its web markup; the component's own attributes win on a clash.

`webDataSet` now accepts `undefined` (dropped) and numeric values. `Slot`, `BottomSheet`, `AnchoredOverlay`, `DropdownContent` and `DropdownList` take a `dataSet` (`contentDataSet` on `AnchoredOverlay`) for their surface, and `DropdownItemAdapter` takes `webData` for per-element row attributes.
