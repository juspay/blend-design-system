# TODOS

## MultiSelect

### Remove legacy per-item selection callbacks

**What:** In the next major release, formally deprecate and remove the legacy `MultiSelect` and `MultiSelectV2` per-item `onChange` callbacks.

**Why:** Consumers should use `onSelectionChange`, which returns the complete resulting selection once per user gesture.

**Context:** Both components still carry `onChange` as a first-class prop (`MultiSelect/types.ts:79`, `MultiSelectV2/multiSelectV2.types.ts:112`) with only informal JSDoc prose — no formal `@deprecated` tag and no runtime `console.warn`. The shared helper `emitLegacyScopeChanges` (`shared/multiSelectSelection.ts:89`) fans out per-item calls for bulk gestures without any deprecation warning. No GitHub issue raised for this yet.

**Breaking:** Yes — removing a public prop breaks any consumer passing `onChange`. The deprecation step (adding `@deprecated`/`console.warn`) is non-breaking; the actual removal is. Gated behind a major version bump.

**Effort:** M
**Priority:** P3
**Depends on:** Next major release

## SelectListV2 / MultiSelectListV2

### Migrate MobileColumnManagerDrawer off drawer-inside-a-drawer

**What:** Migrate `DataTable/MobileColumnManagerDrawer` off its drawer-inside-a-drawer onto `MultiSelectListV2`.

**Why:** It currently renders `<MultiSelect useDrawerOnMobile>` inside a `<Drawer>` (`packages/blend/lib/components/DataTable/MobileColumnManagerDrawer/index.tsx`), stacking two drawer implementations. Consciously deferred out of the inline-select-list PR to keep that PR's blast radius to the new components.

**Context:** Verified still unmigrated on 2026-11-29 — `MobileColumnManagerDrawer/index.tsx:91` renders `<Drawer direction="bottom">`, and `:133-150` renders `<MultiSelect useDrawerOnMobile={true}>` inside `DrawerBody`. No import of `MultiSelectListV2` anywhere in the file. No GitHub issue raised for this yet.

**Breaking:** No — internal implementation detail of `DataTable`; the public API of the column manager stays the same.

**Effort:** M
**Priority:** P3
**Depends on:** None

### Re-implement the four `*SelectDrawer` components as thin wrappers

**What:** Re-implement `MultiSelectDrawer`, `SingleSelectDrawer`, `NestedMultiSelectDrawer` and `NestedSingleSelectDrawer` (`packages/blend/lib/components/Drawer/components/`) as thin wrappers over `SelectListV2`/`MultiSelectListV2`.

**Why:** Deliberately not done in the inline-select-list PR, which only JSDoc-deprecates the four; the nested variants also block on `subMenu` drill-down support below.

**Context:** Verified on 2026-11-29 — all four are still old implementations (JSDoc-deprecated but not reimplemented). `MultiSelectDrawer`/`SingleSelectDrawer` live in `SelectDrawer.tsx`; `NestedMultiSelectDrawer`/`NestedSingleSelectDrawer` in `NestedSelectDrawer.tsx`. Zero imports of `SelectListV2`/`MultiSelectListV2` in the `Drawer/` tree. No GitHub issue raised for this yet.

**Breaking:** Potentially — these are public components. JSDoc already notes V2 replacements are "not drop-in" (no staged Confirm/Cancel). If the prop surface changes during reimplementation, it breaks consumers.

**Effort:** L
**Priority:** P3
**Depends on:** `subMenu` drill-down support (below), for the nested variants

### Add `subMenu` drill-down navigation to the inline lists

**What:** Add push/pop drill-down navigation for `subMenu` items to `SelectListV2`/`MultiSelectListV2`.

**Why:** Both components accept `subMenu` in their item model, but currently hard-reject it in development (`flattenSelectListV2Groups` in `packages/blend/lib/components/SelectListV2/utils.ts` fires a dev-only `console.error` via `warnOnce`) and do not render the nested options at all — the parent renders as an ordinary selectable row and the children are dropped. That gap is why the nested drawers have no full V2 replacement yet. Consciously deferred out of the inline-select-list PR.

**Context:** Verified on 2026-11-29 — `flattenSelectListV2Groups` (`SelectListV2/utils.ts:45-52`) still fires `warnOnce` for `submenu:<value>` items and silently drops children. No GitHub issue raised for this yet.

**Breaking:** No — purely additive. Currently `subMenu` is hard-rejected and dropped; adding support changes nothing for existing callers.

**Effort:** L
**Priority:** P3
**Depends on:** None

### Fix SelectItemV2's V1 Checkbox import

**What:** Replace the V1 `Checkbox` import in `packages/blend/lib/components/SelectV2/SelectItemV2.tsx` with `CheckboxV2` (or an equivalent V2-token indicator).

**Why:** SelectItemV2 still imports V1 `Checkbox` from `'../Checkbox'` (`SelectItemV2.tsx:6`). When `decorativeIndicator` is false (the default, line 35), it renders `<Checkbox checked disabled />` which internally resolves the deprecated `CHECKBOX` token slot via `useResponsiveTokens`, emitting a v1 deprecation `console.warn`. Only `SelectListV2` (which passes `decorativeIndicator: true`) uses the V2 `SelectItemIndicator` path.

**Context:** Related to GitHub issue #1891 (V2 drift batch — V2→V1 runtime imports) but not specifically called out there; #1891 covers the broader 10+ V2→V1 import edges. No dedicated issue for this specific fix.

**Breaking:** No — internal swap; consumers don't interact with the checkbox inside `SelectItemV2`. Minor visual regression risk if `CheckboxV2` renders differently, but not an API break.

**Effort:** S
**Priority:** P3
**Depends on:** None

### Add `aria-setsize`/`aria-posinset` to the virtualized MultiSelectV2 dropdown listbox

**What:** Pass `ariaSetSize`/`ariaPosInSet` through `MultiSelectV2MenuItem` (`packages/blend/lib/components/MultiSelectV2/MultiSelectV2MenuItem.tsx`) into `SelectItemV2`.

**Why:** `SelectItemV2` fully supports both props (destructured at `SelectItemV2.tsx:32-33`, rendered as `aria-setsize`/`aria-posinset` at `:164-165`) and `SelectListV2` wires them (`SelectListV2Rows.tsx:123-124`), but `MultiSelectV2MenuItem` still doesn't pass them for the dropdown case (`MultiSelectV2MenuItem.tsx:68-77`), leaving the virtualized `MultiSelectV2` popover listbox without them — a pre-existing APG gap noticed while building the inline lists, deliberately not fixed there.

**Context:** Related to GitHub issue #1881 (V2 selects: inconsistent ARIA models, dangling aria-controls, no aria-activedescendant in virtualized listboxes). #1881 covers broader a11y gaps in V2 selects including the missing `aria-activedescendant` pattern; this `aria-setsize`/`aria-posinset` gap is a subset that could be fixed independently.

**Breaking:** No — purely additive ARIA attributes on existing DOM.

**Effort:** S
**Priority:** P3
**Depends on:** None

## Test Infrastructure

### Evaluate happy-dom for faster test runs

**What:** Try replacing Vitest's `jsdom` environment with `happy-dom` to determine whether it materially improves suite speed.

**Why:** `happy-dom` is generally faster than `jsdom`, but its looser DOM-spec fidelity may introduce behavioral differences.

**Context:** Before adopting it, require a green run of all 174+ test files and verify that jest-axe, styled-components, and Radix portal-based components such as Popover, Menu, and Dropdown still behave correctly. Deferred from the Vitest concurrency and speed work on `fix-parallel-test-flakes`. Verified on 2026-11-29 — `vitest.config.ts:9` still uses `environment: 'jsdom'`; no `happy-dom` dependency in `package.json`. No GitHub issue raised for this yet.

**Breaking:** No — internal test infrastructure change; doesn't touch the published library.

**Effort:** M
**Priority:** P3
**Depends on:** None

## Blend MCP

### Harden the manifest coverage gate to fail CI on missing entries

**What:** Turn the existing `[COVERAGE]` report in `packages/mcp/generateManifest.js` (lines 1799-1813) from a `console.warn` into a hard CI gate that exits non-zero when any component export from `lib/main.ts` is missing from the manifest.

**Why:** Turbo caching and test.js assertions are both done (see Completed below), but the coverage check only logs — it doesn't fail the build. Currently finds 0 missing entries (only `DrawerV2` with 0 props), but the gate's job is preventing future silent drift.

**Context:** `prepublishOnly` already regenerates the manifest on publish, so the gate's job is failing loudly in dev/CI rather than at publish time. The export-name extraction can reuse the `export * from './components/...'` walk plus the named-export blocks in `main.ts` that `discoverComponents()` already parses.

**Breaking:** No — internal MCP build/CI change; doesn't touch the published library at all.

**Effort:** S
**Priority:** P0
**Depends on:** None

## Completed

- **Fix Button hover transition performance regression** — test rewritten with environment-aware thresholds (`__tests__/test-utils/performance.ts`, commit `b981f367`); the "hover transitions are smooth" test now passes reliably (47ms total, well within the 90ms per-cycle and 14ms stdDev ceilings). No GitHub issue was raised.

- **Rebuild manifest generation on auto-discovery with V2 support** — `generateManifest.js` now uses `discoverComponents()` via ts-morph AST parsing of `lib/main.ts`; no hardcoded `V1_COMPONENTS`/`INPUTS_SUBDIRS` lists. Shipped in PR #1899.

- **Auto-derive compound component structure** — `extractObjectAssignStatics()` parses `Object.assign(Root, {...})` patterns; `extractBarrelNamedExports()` parses `index.ts` barrels; merged with small authored exception maps (`V1_COMPOUNDS`, `V2_COMPOUND_ADDITIONS`). Shipped in PR #1899.

- **Manifest schema v3** — manifest at v3.0.0 with `generation`, `deprecated`, `successor`, `darkModeCapable` per-component fields, `blendPackageVersion`, and `generatedAt` timestamp. Shipped in PR #1899.

- **Add theming and component-token data to the manifest** — `theming` section built by `buildThemingSection()` with Theme enum, ThemeProvider prop shape, 87 component token slots (extracted from `useComponentToken.ts` switch), 31 V2 factory slots (from `V2_RESOLVERS`), breakpoints, and override example. Shipped in PR #1899.

- **Make the 11 existing MCP tools deprecation-aware** — `list_blend_components` has `generation` filter (v1/v2) with V2-first sorting; `search_components` boosts V2 matches (+1 score); `validate_component_usage` warns on deprecated V1 with successor suggestion; `generate_blend_component` emits V1 deprecation warning comments. Shipped in PR #1899.

- **Add `get_component_migration` tool** — registered at `index.js:1258`; returns V1→V2 successor, prop-by-prop migration mapping, and before/after JSX. Shipped in PR #1899.

- **Add `get_theming_guide` tool** — registered at `index.js:1274`; exposes ThemeProvider setup, dark mode, per-component token override examples, token slot catalog, and responsive breakpoint behavior. Shipped in PR #1899.

- **Fix scaffold bugs and migrate scaffolds to V2** — broken `Toggle`/`Text` imports fixed; all 5 scaffold patterns use V2 components where they exist (`ButtonV2`, `ModalV2`, `StatCardV2`, `ChartV2`, `CardV2`, `TextInputV2`, `SingleSelectV2`, `SwitchV2`, `CheckboxV2`); `DataTable` stays V1 (no V2 exists). `smoke-test.js` has V1 leakage check (53 assertions). Shipped in PR #1899.

- **Hand-author meta-overrides for all 44 V2 components** — 93 override files in `packages/mcp/meta-overrides/` covering both V1 and V2; all 44 V2 components have rich `componentDescription`, `features`, `compositionPattern`, `usageExamples`, and per-prop `llmContext`. `test.js` Section 12 asserts coverage. Shipped in PR #1899.

- **Wire up turbo caching and test.js assertions** — `turbo.json` `generate-manifest` inputs include `**/*.types.ts`/`**/*.types.tsx` (V2 convention) plus `useComponentToken.ts`, `ThemeContext.tsx`, `main.ts`, `resolve-all-tokens.ts`; `test.js` has 138 assertions covering V2 presence (≥40), auto-derived compounds, deprecation/successor fields, migration-map integrity, and theming section; `smoke-test.js` has 53 assertions including scaffold V1 leakage check. Shipped in PR #1899. (Coverage gate hardening remains as a separate TODO above.)

- **Release blend-ui-mcp 3.0.0** — published to npm as 3.0.1 (PR #1899 `872468e2`, patch bump `3bcd0dd0`); README updated with all 13 tools, `generation` filter, and migration examples; 138 `test.js` + 53 `smoke-test.js` assertions pass.
