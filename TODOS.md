# TODOS

## Ship

### Fix Button hover transition performance regression

**What:** Investigate and fix the failing `Button Performance > Animation Performance > hover transitions are smooth` test.

**Why:** The full Blend suite reports an intermittent performance regression, so the repository's performance baseline is not reliable.

**Context:** `/ship` observed this pre-existing failure on branch `funnel-chart-and-tooltips` on 2026-08-06: `Performance test failed: 14.04ms > 14ms` in `packages/blend/__tests__/components/Button/Button.performance.test.tsx`. A later full run passed but still emitted performance-regression warnings for the same test. The branch does not modify the Button test or implementation; reproduce with `pnpm run test:run` from `packages/blend` and check the local performance baseline before changing code.

**Effort:** M
**Priority:** P0
**Depends on:** None

## MultiSelect

### Remove legacy per-item selection callbacks

**What:** In the next major release, formally deprecate and remove the legacy `MultiSelect` and `MultiSelectV2` per-item `onChange` callbacks.

**Why:** Consumers should use `onSelectionChange`, which returns the complete resulting selection once per user gesture.

**Context:** Provide migration guidance when removing the callbacks so existing consumers can move to `onSelectionChange` without ambiguity.

**Effort:** M
**Priority:** P3
**Depends on:** Next major release

## SelectListV2 / MultiSelectListV2

### Migrate MobileColumnManagerDrawer off drawer-inside-a-drawer

**What:** Migrate `DataTable/MobileColumnManagerDrawer` off its drawer-inside-a-drawer onto `MultiSelectListV2`.

**Why:** It currently renders `<MultiSelect useDrawerOnMobile>` inside a `<Drawer>` (`packages/blend/lib/components/DataTable/MobileColumnManagerDrawer/index.tsx`), stacking two drawer implementations. Consciously deferred out of the inline-select-list PR to keep that PR's blast radius to the new components.

**Effort:** M
**Priority:** P3
**Depends on:** None

### Re-implement the four `*SelectDrawer` components as thin wrappers

**What:** Re-implement `MultiSelectDrawer`, `SingleSelectDrawer`, `NestedMultiSelectDrawer` and `NestedSingleSelectDrawer` (`packages/blend/lib/components/Drawer/components/`) as thin wrappers over `SelectListV2`/`MultiSelectListV2`.

**Why:** Deliberately not done in the inline-select-list PR, which only JSDoc-deprecates the four; the nested variants also block on `subMenu` drill-down support below.

**Effort:** L
**Priority:** P3
**Depends on:** `subMenu` drill-down support (below), for the nested variants

### Add `subMenu` drill-down navigation to the inline lists

**What:** Add push/pop drill-down navigation for `subMenu` items to `SelectListV2`/`MultiSelectListV2`.

**Why:** Both components accept `subMenu` in their item model, but currently hard-reject it in development (`flattenSelectListV2Groups` in `packages/blend/lib/components/SelectListV2/utils.ts` fires a dev-only `console.error` via `warnOnce`) and do not render the nested options at all — the parent renders as an ordinary selectable row and the children are dropped. That gap is why the nested drawers have no full V2 replacement yet. Consciously deferred out of the inline-select-list PR.

**Effort:** L
**Priority:** P3
**Depends on:** None

### Fix SelectItemV2's V1 Checkbox import

**What:** Replace the V1 `Checkbox` import in `packages/blend/lib/components/SelectV2/SelectItemV2.tsx` with `CheckboxV2` (or an equivalent V2-token indicator).

**Why:** It resolves the deprecated `CHECKBOX` token slot via `useResponsiveTokens`, so every `MultiSelectV2` dropdown consumer already emits a v1 deprecation `console.warn`. Pre-existing and out of the inline-select-list PR's blast radius — `SelectListV2`/`MultiSelectListV2` use `SelectItemIndicator` instead, not this code path.

**Effort:** S
**Priority:** P3
**Depends on:** None

### Add `aria-setsize`/`aria-posinset` to the virtualized MultiSelectV2 dropdown listbox

**What:** Pass `ariaSetSize`/`ariaPosInSet` through `MultiSelectV2MenuItem` (`packages/blend/lib/components/MultiSelectV2/MultiSelectV2MenuItem.tsx`) into `SelectItemV2`.

**Why:** `SelectItemV2` already supports both props and `SelectListV2` wires them for its listbox, but `MultiSelectV2MenuItem` doesn't pass them for the dropdown case, leaving the virtualized `MultiSelectV2` popover listbox without them — a pre-existing APG gap noticed while building the inline lists, deliberately not fixed there.

**Effort:** S
**Priority:** P3
**Depends on:** None

## Test Infrastructure

### Evaluate happy-dom for faster test runs

**What:** Try replacing Vitest's `jsdom` environment with `happy-dom` to determine whether it materially improves suite speed.

**Why:** `happy-dom` is generally faster than `jsdom`, but its looser DOM-spec fidelity may introduce behavioral differences.

**Context:** Before adopting it, require a green run of all 174+ test files and verify that jest-axe, styled-components, and Radix portal-based components such as Popover, Menu, and Dropdown still behave correctly. Deferred from the Vitest concurrency and speed work on `fix-parallel-test-flakes`.

**Effort:** M
**Priority:** P3
**Depends on:** None

## Blend MCP

Plan for `blend-ui-mcp` 3.0.0 — bring the MCP in line with the current component library. Decisions: V1 components stay in the manifest with deprecation flags (not removed); both new tools (`get_component_migration`, `get_theming_guide`) ship in this pass; all 44 V2 components get hand-authored meta-overrides before release; scaffolds emit V2 wherever a V2 exists.

### Rebuild manifest generation on auto-discovery with V2 support

**What:** Replace the hardcoded `V1_COMPONENTS` / `INPUTS_SUBDIRS` lists in `packages/mcp/generateManifest.js` with a directory walk over `packages/blend/lib/components` that discovers components automatically — excluding `Primitives`, `common`, `shared`, `animations`, `SelectorsContent`, and resolving umbrella dirs (`Inputs/*`, `InputsV2/*`, `SelectorV2/*`, `ButtonV2/ButtonGroupV2`). Extend file discovery to the V2 naming convention (`<camel>V2.types.ts`, e.g. `buttonV2.types.ts`) and verify the `buildPropsArray` TypeAlias path flattens V2 props (`ButtonV2Props = ButtonBaseProps & {...} & Omit<React.ButtonHTMLAttributes<...>>`).

**Why:** The manifest is a 50-component, V1-only snapshot generated from blend `0.0.38-beta.1` (current: `0.0.39-beta.4`). `lib/main.ts` now exports ~85 component entries; 48 are missing from the manifest — all 44 V2 components plus `Badge`, `SingleDatePicker`, `TimePicker`, `SplitTag`, `Sidebar`, `EmptyState`, `Spinner`, `Timeline`, `TruncatedTextWithTooltipV2`, `GradientBlur`, `MultiSelectGroup`, `SingleSelectGroup`. The MCP currently steers LLMs toward the deprecated generation.

**Context:** `CATEGORY_MAP.navigation` already lists `Sidebar` but `V1_COMPONENTS` never scans it — dead reference to remove. New components need category assignments (fall back to `general` deliberately, don't guess). Auto-discovery must stay stable as components are added, so the coverage gate (below) — not the list — is the correctness check.

**Effort:** L
**Priority:** P0
**Depends on:** None

### Auto-derive compound component structure

**What:** Derive compound/sub-component relationships in `generateManifest.js` from source instead of the hardcoded 4-entry `COMPOUND_COMPONENTS` map: (1) parse `Object.assign(Root, { Header, Footer, ... })` statics via AST — used by `CardV2`, `Timeline`, `Skeleton` compound; (2) treat barrel-exported siblings as related sub-components (e.g. `ButtonV2/index.ts` exports `IconButton`, `LinkButton`, `ButtonGroupV2`); (3) keep a small authored exceptions map for cases the AST can't infer (e.g. `ModalV2`'s internal `ModalV2Header`/`ModalV2Footer` files are not exported from its barrel).

**Why:** V2 composition is much richer than V1 (CardV2 has 8 statics; SidebarV2 has SecondarySidebar/Header/Footer/Panel/MobileNavigation) and `get_component_composition` currently knows none of it. The V1 map also misses that sub-component registration already works (`AccordionItem`, `RadioGroup`, `SwitchGroup` are top-level entries).

**Context:** Blend's compound statics use `Object.assign` plus an explicit type annotation (see `Skeleton/SkeletonCompound.tsx`, RFC on compound components) — the annotation block listing `typeof <Static>` is a reliable parse target for the statics list.

**Effort:** M
**Priority:** P0
**Depends on:** Auto-discovery with V2 support

### Manifest schema v3: generation, deprecation, successor, dark-mode metadata

**What:** Bump the manifest to schema v3 and add per-component fields: `generation: 'v1' | 'v2'`, `deprecated: boolean`, `successor: string` (V1 → V2 component name, empty for V2), and `darkModeCapable: boolean`. Stamp `blendPackageVersion` and a `generatedAt` timestamp. Author the V1→V2 successor map — mostly a name transform (`Button` → `ButtonV2`) with an exceptions table (`Tags` → `TagV2`/`TagGroupV2`, `Select` → `SelectV2`/`SelectListV2`, `Upload` → `UploadV2` under InputsV2, `Charts` → `ChartsV2`, `Directory`/`CodeBlock` have no V2 successor).

**Why:** The keep-V1-with-deprecation-flags decision needs structured metadata the runtime tools can consume; LLMs need to be told which generation is current and where dark mode works (V2 supports dark mode; most V1 is light-only with known exceptions — Modal, Card, Upload, Tags, Badge, Timeline, AvatarGroup, ButtonGroup, CodeBlock, Directory, Skeleton, SidebarMobile, DateRangePicker).

**Context:** Keep `manifest.version` in sync with the MCP server version (3.x). Bump `packages/mcp/package.json` to `3.0.0` since tool output shapes change (breaking for anyone parsing raw JSON).

**Effort:** M
**Priority:** P0
**Depends on:** Auto-discovery with V2 support

### Add theming and component-token data to the manifest

**What:** Add a `theming` section to the manifest: `Theme` enum values, `ThemeProvider` prop shape (`{ foundationTokens, componentTokens, breakpoints, theme, target }` with deep-merge override semantics), the list of component token slots (authoritative source: the switch in `lib/context/useComponentToken.ts`), which slots are V1 vs V2, and which V2 components ship token factories (source: `V2_RESOLVERS` in `packages/token-engine/src/resolve-all-tokens.ts`).

**Why:** The MCP knows only 5 foundation token categories and nothing about dark mode, ThemeProvider overrides, or the responsive `{ sm, lg }` component-token structure — an LLM cannot build a correctly themed Blend app today.

**Context:** Extract the slot list programmatically from the `useComponentToken` switch rather than hand-maintaining a list, so new slots (added in lockstep across `ThemeContext.tsx` / `initComponentTokens.ts` / `useComponentToken.ts`) are picked up automatically.

**Effort:** M
**Priority:** P1
**Depends on:** None

### Make the 11 existing MCP tools deprecation-aware

**What:** Update `packages/mcp/index.js` tool handlers: `list_blend_components` gains a `generation` filter and shows deprecation/successor badges; `search_components` boosts V2 matches and appends "deprecated — use X" to V1 results; `get_blend_component_props` / `get_component_variants` / `get_component_composition` pass through the new schema fields; `validate_component_usage` warns when validating a deprecated V1 component and suggests the successor; `generate_blend_component` emits a warning comment in generated code when the requested component is V1.

**Why:** With both generations in the manifest, every discovery and codegen path must actively redirect LLMs to V2 or the deprecation metadata has no effect on behavior.

**Context:** Keep error messages and output JSON backward-compatible where possible (additive fields, no renames) to limit blast radius beyond the new fields themselves.

**Effort:** M
**Priority:** P0
**Depends on:** Manifest schema v3

### Add `get_component_migration` tool (V1 → V2)

**What:** New MCP tool that takes a V1 component name (and optionally a props object) and returns the V2 successor, a prop-by-prop migration mapping (kept / renamed / removed / added), and corrected JSX for the migrated usage. Author the migration map as a data file in the MCP package — start from the successor map and enrich per component; prioritize the high-traffic pairs (Button→ButtonV2, Modal→ModalV2, Tabs→TabsV2, TextInput→TextInputV2, Select family, Snackbar→SnackbarV2, Drawer→DrawerV2, Tooltip→TooltipV2, Switch→SwitchV2, Checkbox→CheckboxV2, Radio→RadioV2).

**Why:** The decided keep-both manifest makes migration guidance the highest-value new capability — consumers with V1 codebases get an actionable path rather than just a deprecation flag.

**Context:** Where a V1 prop has no V2 equivalent (e.g. removed per-item callbacks on MultiSelect — see the separate MultiSelect todo), the map must say what to use instead (`onSelectionChange`) rather than silently dropping it.

**Effort:** L
**Priority:** P1
**Depends on:** Manifest schema v3

### Add `get_theming_guide` tool

**What:** New MCP tool exposing the manifest's theming section: ThemeProvider setup (with and without custom tokens), enabling dark mode, per-component token override examples (deep-merge semantics — provide only the paths you want to change), the component token slot catalog, and responsive breakpoint behavior (`useBreakPoints` maps only 320–1023px to `sm`).

**Why:** Chosen as the second new tool for this pass; theming is the other capability the MCP has zero knowledge of, and Token Studio / brand resolution build on the same token model.

**Context:** Reuse the `theming` manifest section from the theming-data task so the tool stays a thin lookup like the others.

**Effort:** S
**Priority:** P1
**Depends on:** Theming and component-token data in the manifest

### Fix scaffold bugs and migrate scaffolds to V2

**What:** In `packages/mcp/index.js` scaffold generators: fix the two verified broken imports — `Toggle` (does not exist in Blend; replace with `SwitchV2`) and `Text` (not exported from the package — `components/Text` is Charts-internal only; replace with plain HTML or drop). Then migrate the 5 scaffold patterns to V2 components where they exist: `ButtonV2`, `ModalV2`, `StatCardV2`, `ChartsV2`, `CardV2`, `TextInputV2`, `SingleSelectV2`, `SwitchV2`. `DataTable` stays V1 (no V2 exists).

**Why:** All 4 scaffolds that emit `Text` currently generate code with a broken import, and `settings_form` generates a `Toggle` import that doesn't exist — the MCP ships code that cannot compile. Scaffolds also model V1 patterns (e.g. `Modal` `headerSlot`/`footerSlot` instead of `ModalV2`'s structure), teaching LLMs deprecated usage.

**Context:** Verify each migrated scaffold's generated JSX against the current V2 props from the regenerated manifest — the scaffolds hardcode prop names, which is how the `Toggle`/`Text` drift happened. Consider adding a test that compiles or at least import-checks scaffold output against the manifest component list.

**Effort:** M
**Priority:** P0
**Depends on:** Manifest schema v3 (for accurate V2 prop data)

### Hand-author meta-overrides for all 44 V2 components

**What:** Author `packages/mcp/meta-overrides/<component>v2.json` for every V2 component: `componentDescription`, `features`, `compositionPattern`, `usageExamples`, and per-prop `llmContext` / `propDescription` following the existing 47 V1 override files as the quality bar. Seed draft content from Storybook stories (`apps/storybook/stories/components`) and ascent docs, then hand-finish.

**Why:** Decided: all 44 hand-authored before release. The auto-generated `llmContext` fallback is generic ("Controls the x"); the V1 overrides are what make the MCP genuinely useful (e.g. Button's "Never use more than one PRIMARY per action group") and V2 has none of it.

**Context:** Suggested batching order: (1) ButtonV2 family incl. IconButton/LinkButton/ButtonGroupV2, (2) inputs (TextInputV2, TextAreaV2, NumberInputV2, OTPInputV2, SearchInputV2, MultiValueInputV2, ChatInputV2, UploadV2), (3) Select family (SelectV2, SingleSelectV2, MultiSelectV2, SelectListV2), (4) overlay/layout (ModalV2, DrawerV2, PopoverV2, TooltipV2, SidebarV2, TopbarV2), (5) feedback + display (AlertV2, SnackbarV2, TagV2, TagGroupV2, CardV2, StatCardV2, ChartsV2, AccordionV2, TabsV2, StepperV2, BreadcrumbV2, AvatarV2, CheckboxV2, RadioV2, SwitchV2, ProgressBarV2, CodeEditorV2, KeyValuePairV2, MenuV2, Timeline, EmptyState, Spinner, TruncatedTextWithTooltipV2). Gate: `node test.js` should assert a non-trivial llmContext coverage ratio for V2 entries.

**Effort:** L
**Priority:** P1
**Depends on:** Auto-discovery with V2 support (final V2 component list)

### Wire up turbo caching, tests, and a coverage gate

**What:** Three build changes: (1) `turbo.json` `generate-manifest` inputs — currently only `components/**/types.ts` / `types.tsx`, must add `**/*.types.ts` (V2 convention) or V2 source changes won't invalidate the manifest cache; (2) extend `packages/mcp/test.js` with assertions for V2 presence, auto-derived compounds, deprecation/successor fields, migration-map integrity (every V1 with a successor has a mapping), and scaffold output referencing only manifest components (would have caught `Toggle`/`Text`); (3) add a coverage-gate script asserting every component export reachable from `lib/main.ts` has a manifest entry, run as part of the mcp build.

**Why:** The manifest drifted silently because nothing checks it against the library — the turbo input patterns even guarantee stale caches for V2 files. The gate turns "manifest is current" from a manual discipline into a CI invariant.

**Context:** `prepublishOnly` already regenerates the manifest on publish, so the gate's job is failing loudly in dev/CI rather than at publish time. The export-name extraction can reuse the `export * from './components/...'` walk plus the named-export blocks in `main.ts`.

**Effort:** S
**Priority:** P0
**Depends on:** Auto-discovery with V2 support, Manifest schema v3

### Release blend-ui-mcp 3.0.0

**What:** Regenerate the manifest against the final library state, run the full `node test.js`, smoke-test with `npx @modelcontextprotocol/inspector index.js` (all 13 tools), update `packages/mcp/README.md` (new tools, `generation` filter, migration examples), bump to `3.0.0`, and publish per `packages/mcp/PUBLISHING.md`.

**Why:** Ships the improvement pass; version 3.0.0 signals the manifest schema and tool output changes.

**Context:** Release-blocking dependencies: all 44 V2 meta-overrides authored, scaffolds fixed, coverage gate green. Consider a changelog entry noting the V1 deprecation metadata and the two scaffold bug fixes.

**Effort:** S
**Priority:** P2
**Depends on:** All Blend MCP tasks above

## Completed
