# blend-ui-mcp

[![npm version](https://img.shields.io/npm/v/blend-ui-mcp)](https://www.npmjs.com/package/blend-ui-mcp)
[![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green)](package.json)
[![License](https://img.shields.io/badge/license-MIT-green)](https://github.com/juspay/blend-design-system/blob/main/LICENSE)
[![MCP](https://img.shields.io/badge/protocol-MCP-purple)](https://modelcontextprotocol.io)

An MCP (Model Context Protocol) server for the [Blend Design System](https://github.com/juspay/blend-design-system) ([npm](https://www.npmjs.com/package/@juspay/blend-design-system)). It enables AI assistants (Claude, Cursor, Cline, Windsurf, etc.) to discover components, understand props and variants, generate correct React code, validate usage, retrieve design tokens, scaffold full UI sections, guide V1→V2 migrations, and explain the theming system — all grounded in the real Blend component manifest rather than hallucinated APIs.

**v3.0.0** ships full V2 component coverage (96 components: 53 V1 + 43 V2), deprecation metadata with successor mapping, 36 V1→V2 migration guides, 87 component token slots with theme provider documentation, and V2-first scaffolding.

- **MCP server source**: [github.com/juspay/blend-design-system/tree/dev/packages/mcp](https://github.com/juspay/blend-design-system/tree/dev/packages/mcp)
- **MCP server npm**: [npmjs.com/package/blend-ui-mcp](https://www.npmjs.com/package/blend-ui-mcp)
- **Blend Design System**: [github.com/juspay/blend-design-system](https://github.com/juspay/blend-design-system)
- **Blend npm package**: [npmjs.com/package/@juspay/blend-design-system](https://www.npmjs.com/package/@juspay/blend-design-system)

---

## Installation

### Claude Desktop

**Step 1** — Open your Claude Desktop config file:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

**Step 2** — Add the `blend-design-system` entry under `mcpServers`:

```json
{
    "mcpServers": {
        "blend-design-system": {
            "command": "npx",
            "args": ["-y", "blend-ui-mcp"]
        }
    }
}
```

**Step 3** — Save the file and **restart Claude Desktop**.

**Step 4** — Verify it's working. Ask Claude:

> _"List all Blend design system components"_

Claude should call `list_blend_components` and return the full component catalog.

---

### Cursor

**Step 1** — Open Cursor Settings → MCP → Add new server, or create `.cursor/mcp.json` in your project root:

```json
{
    "mcpServers": {
        "blend-design-system": {
            "command": "npx",
            "args": ["-y", "blend-ui-mcp"]
        }
    }
}
```

**Step 2** — Restart Cursor or reload the MCP servers.

---

### Windsurf

**Step 1** — Edit `~/.codeium/windsurf/mcp_config.json`:

```json
{
    "mcpServers": {
        "blend-design-system": {
            "command": "npx",
            "args": ["-y", "blend-ui-mcp"]
        }
    }
}
```

**Step 2** — Restart Windsurf.

---

### Cline (VS Code)

**Step 1** — Open the Cline panel in VS Code → MCP Servers tab → click **Edit Config**.

**Step 2** — Add:

```json
{
    "mcpServers": {
        "blend-design-system": {
            "command": "npx",
            "args": ["-y", "blend-ui-mcp"]
        }
    }
}
```

**Step 3** — Save and let Cline reconnect.

---

## Tools

### 1. `list_blend_components`

Lists all available Blend components, optionally filtered by category or generation.

**Input params:**

| Param        | Type   | Required | Description                                                                       |
| ------------ | ------ | -------- | --------------------------------------------------------------------------------- |
| `category`   | string | No       | Filter by: `action`, `input`, `data-display`, `feedback`, `navigation`, `overlay` |
| `generation` | string | No       | Filter by `v1` or `v2`                                                            |

Each entry includes `generation` (`v1`/`v2`), `deprecated` (boolean), `darkModeCapable`, and `successor` (for deprecated V1 components). Results are sorted V2-first.

**Example:**

```json
{ "tool": "list_blend_components", "arguments": { "generation": "v2" } }
```

---

### 2. `search_components`

Searches components by keyword, use-case, or feature description. Use this when you don't know the exact component name. V2 components are ranked above their deprecated V1 counterparts.

**Input params:**

| Param   | Type   | Required | Description                                |
| ------- | ------ | -------- | ------------------------------------------ |
| `query` | string | Yes      | Keywords, use-case, or feature description |

**Example:**

```json
{
    "tool": "search_components",
    "arguments": { "query": "dropdown select options" }
}
```

---

### 3. `get_blend_component_props`

Returns the full prop list for a component: names, types, required flags, defaults, enum references, and LLM guidance. For deprecated V1 components, the response includes a `deprecationNotice` with the recommended V2 successor.

**Input params:**

| Param           | Type   | Required | Description                       |
| --------------- | ------ | -------- | --------------------------------- |
| `componentName` | string | Yes      | Component name (case-insensitive) |

**Example:**

```json
{
    "tool": "get_blend_component_props",
    "arguments": { "componentName": "Button" }
}
```

**Example output (abbreviated):**

```json
{
    "componentName": "Button",
    "props": [
        {
            "propName": "buttonType",
            "propType": "ButtonType",
            "required": false
        },
        { "propName": "text", "propType": "string", "required": false },
        { "propName": "loading", "propType": "boolean", "required": false }
    ]
}
```

---

### 4. `get_component_variants`

Returns all enum types and their valid members for a component. Use this before generating code to know valid enum values.

**Input params:**

| Param           | Type   | Required | Description    |
| --------------- | ------ | -------- | -------------- |
| `componentName` | string | Yes      | Component name |

**Example:**

```json
{ "tool": "get_component_variants", "arguments": { "componentName": "Button" } }
```

**Example output:**

```json
{
    "componentName": "Button",
    "enums": {
        "ButtonType": {
            "PRIMARY": "primary",
            "SECONDARY": "secondary",
            "DANGER": "danger",
            "SUCCESS": "success"
        },
        "ButtonSize": { "SMALL": "sm", "MEDIUM": "md", "LARGE": "lg" },
        "ButtonSubType": {
            "DEFAULT": "default",
            "ICON_ONLY": "iconOnly",
            "INLINE": "inline"
        }
    }
}
```

---

### 5. `get_component_composition`

Returns compound component structure, composition pattern, and usage examples. Essential for components like Accordion, Radio, Switch, and Tabs that require specific parent-child relationships.

**Input params:**

| Param           | Type   | Required | Description    |
| --------------- | ------ | -------- | -------------- |
| `componentName` | string | Yes      | Component name |

**Example:**

```json
{
    "tool": "get_component_composition",
    "arguments": { "componentName": "Accordion" }
}
```

**Example output (abbreviated):**

```json
{
    "componentName": "Accordion",
    "isCompound": true,
    "subComponents": ["AccordionItem"],
    "compositionPattern": "Accordion wraps AccordionItem children. Each AccordionItem needs a unique 'value' and a 'title'.",
    "subComponentProps": {
        "AccordionItem": [
            { "propName": "value", "propType": "string", "required": true },
            { "propName": "title", "propType": "string", "required": true }
        ]
    }
}
```

---

### 6. `generate_blend_component`

Generates ready-to-use React JSX for a Blend component with correct prop syntax and import statements.

**Input params:**

| Param            | Type            | Required | Description                                    |
| ---------------- | --------------- | -------- | ---------------------------------------------- |
| `componentName`  | string          | Yes      | Component to generate                          |
| `props`          | object          | Yes      | Props key-value map                            |
| `children`       | string \| array | No       | String content or nested child component specs |
| `includeImports` | boolean         | No       | Include import statement (default: `true`)     |

**Example:**

```json
{
    "tool": "generate_blend_component",
    "arguments": {
        "componentName": "Button",
        "props": {
            "buttonType": "ButtonType.DANGER",
            "size": "ButtonSize.MEDIUM",
            "text": "Delete account",
            "loading": false
        }
    }
}
```

**Output:**

```tsx
import { Button, ButtonSize, ButtonType } from '@juspay/blend-design-system'
;<Button
    buttonType={ButtonType.DANGER}
    size={ButtonSize.MEDIUM}
    text="Delete account"
    loading={false}
/>
```

---

### 7. `scaffold_blend_section`

Generates a complete multi-component UI section for common layout patterns. Returns production-ready JSX with imports.

**Input params:**

| Param            | Type    | Required | Description                                 |
| ---------------- | ------- | -------- | ------------------------------------------- |
| `sectionType`    | string  | Yes      | One of the 5 section types below            |
| `options`        | object  | No       | Section-specific configuration              |
| `includeImports` | boolean | No       | Include import statements (default: `true`) |

**Available `sectionType` values:**

| Value                            | Description                                                                             |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| `fintech_kpi_summary_with_chart` | KPI stat cards with a chart — for dashboards showing revenue, volume, or growth metrics |
| `transaction_list_with_controls` | DataTable with search input, filter dropdowns, and action buttons                       |
| `interactive_modal_with_form`    | Modal containing a form with TextInputs and submit/cancel Buttons                       |
| `settings_form`                  | Settings page with Card sections, TextInputs, SingleSelects, and a save Button          |
| `data_table_with_filters`        | DataTable with filter bar, search, and export controls                                  |

**Example:**

```json
{
    "tool": "scaffold_blend_section",
    "arguments": {
        "sectionType": "fintech_kpi_summary_with_chart",
        "options": { "title": "Financial Overview" }
    }
}
```

---

### 8. `validate_component_usage`

Validates a props object against the manifest for a component. Catches unknown props, suggests corrections for typos (fuzzy match), and flags invalid enum values.

**Input params:**

| Param           | Type   | Required | Description                   |
| --------------- | ------ | -------- | ----------------------------- |
| `componentName` | string | Yes      | Component to validate against |
| `props`         | object | Yes      | Props object to validate      |

**Example:**

```json
{
    "tool": "validate_component_usage",
    "arguments": {
        "componentName": "Button",
        "props": { "typ": "primary", "txt": "Submit" }
    }
}
```

**Output:**

```json
{
    "valid": false,
    "errors": [
        "Unknown prop 'typ' on Button. Did you mean 'buttonType'?",
        "Unknown prop 'txt' on Button. Did you mean 'text'?"
    ],
    "warnings": [],
    "suggestions": [
        "Use the 'get_blend_component_props' tool to see all valid props for Button."
    ]
}
```

---

### 9. `get_theme_tokens`

Returns Blend design token values by category: colors, spacing, borders, shadows, or typography.

**Input params:**

| Param      | Type   | Required | Description                                                                                         |
| ---------- | ------ | -------- | --------------------------------------------------------------------------------------------------- |
| `category` | string | No       | `colors`, `spacing`, `borders`, `shadows`, or `typography`. Omit for an overview of all categories. |

**Example:**

```json
{ "tool": "get_theme_tokens", "arguments": { "category": "colors" } }
```

---

### 10. `generate_component_documentation`

Generates complete Markdown documentation for a component including props table, enum values, usage examples, and composition guide.

**Input params:**

| Param           | Type   | Required | Description           |
| --------------- | ------ | -------- | --------------------- |
| `componentName` | string | Yes      | Component to document |

**Example:**

```json
{
    "tool": "generate_component_documentation",
    "arguments": { "componentName": "TextInput" }
}
```

---

### 11. `get_server_info`

Returns MCP server status, manifest metadata, component count by category, generation breakdown, and tool inventory.

**Input params:** none

**Example output:**

```json
{
    "serverVersion": "3.0.0",
    "sdkVersion": "1.27.1",
    "mcpPackage": "blend-ui-mcp",
    "blendPackage": "@juspay/blend-design-system",
    "blendPackageVersion": "0.0.39-beta.4",
    "manifestGeneratedAt": "2026-11-29T...",
    "componentCount": 96,
    "toolCount": 13,
    "deprecatedCount": 36,
    "migrationCount": 36,
    "aliasCount": 152,
    "tokenSlotCount": 87,
    "generations": { "v1": 53, "v2": 43 },
    "categories": {
        "input": 30,
        "data-display": 25,
        "feedback": 12,
        "navigation": 14,
        "action": 8,
        "overlay": 7
    }
}
```

---

### 12. `get_component_migration`

Returns a V1→V2 migration guide for a deprecated component: the successor, prop mappings (renamed/removed/added props), code examples, and behavioral changes. Use this when modernizing existing Blend code.

**Input params:**

| Param           | Type   | Required | Description                          |
| --------------- | ------ | -------- | ------------------------------------ |
| `componentName` | string | Yes      | V1 component name (case-insensitive) |

**Example:**

```json
{
    "tool": "get_component_migration",
    "arguments": { "componentName": "Toggle" }
}
```

**Example output (abbreviated):**

```json
{
    "component": "Toggle",
    "successor": "SwitchV2",
    "summary": "SwitchV2 replaces Toggle with dark mode support and token-based styling.",
    "propMappings": [
        {
            "from": "onSelect",
            "to": "onChange",
            "note": "Renamed for consistency"
        },
        {
            "from": "options",
            "to": null,
            "note": "Removed — use SwitchV2Group for groups"
        }
    ],
    "beforeCode": "<Toggle checked={v} onSelect={setV} />",
    "afterCode": "<SwitchV2 checked={v} onChange={setV} />"
}
```

---

### 13. `get_theming_guide`

Returns the Blend theming guide: `ThemeProvider` props, component token override patterns, the full token slot catalog (87 slots mapped to components), V2 token factory slots, and breakpoint behavior. Use this when customizing themes or brand tokens.

**Input params:**

| Param     | Type   | Required | Description                                                                            |
| --------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `section` | string | No       | Optional focus: `overview`, `themeProvider`, `componentTokens`, `slots`, `breakpoints` |

**Example:**

```json
{
    "tool": "get_theming_guide",
    "arguments": { "section": "componentTokens" }
}
```

---

## Keeping Up to Date

`npx` caches packages by version. When a new `blend-ui-mcp` version is published, users get it automatically on the next Claude Desktop restart. To force the latest immediately:

```bash
npx -y blend-ui-mcp@latest
```

---

## For Contributors

### Regenerating the manifest

The manifest (`manifest.json`) is a pre-built snapshot of all component props and enums generated from the Blend TypeScript source (schema v3). It is auto-regenerated before every npm publish via `prepublishOnly`. To regenerate manually after component source changes:

```bash
cd packages/mcp
node generateManifest.js
```

The generator auto-discovers all components from `packages/blend/lib/main.ts`, extracts props/enums from `.types.ts` files, resolves compound sub-components, builds V1→V2 migrations from `SUCCESSOR_MAP`, and generates the theming section from `useComponentToken.ts`. Commit the updated `manifest.json` alongside any component type changes.

### Adding LLM context via meta-overrides

Each component can have a `meta-overrides/<componentname>.json` file with hand-authored descriptions, usage examples, and prop guidance that gets merged into the manifest at generation time. V2 components have rich meta-overrides with composition patterns, feature lists, and per-prop `llmContext`:

```json
{
    "componentDescription": "Human-written description for the LLM.",
    "features": ["Feature 1", "Feature 2"],
    "compositionPattern": "Explain how to compose this component.",
    "usageExamples": [
        {
            "title": "Example title",
            "description": "What this example shows.",
            "code": "<MyComponent prop=\"value\" />"
        }
    ],
    "propOverrides": {
        "propName": {
            "llmContext": "Guidance for the LLM on when and how to use this prop.",
            "propDescription": "Short description for the props table."
        }
    }
}
```

> **Note:** Override filenames use the **primary export name** lowercased (e.g. `buttonv2.json`, `chartv2.json`). The generator also falls back to the discovered directory name. Keys in `propOverrides` must exactly match a prop name in the manifest. To list valid prop names:
>
> ```bash
> node -e "const m=JSON.parse(require('fs').readFileSync('manifest.json','utf-8')); console.log(m.components['ButtonV2'].props.map(p=>p.propName))"
> ```

### Running tests

```bash
cd packages/mcp
node test.js
```

138 assertions across manifest integrity, compound components, enum extraction, meta-override application, validator logic, prop count sanity, V2 coverage, V2 compounds, deprecation/migrations, theming, alias resolution, V2 meta-overrides, and deprecation-aware validation. Exits with code 0 on all pass.

---

## Environment Variables

| Variable                     | Default                       | Description                                                                                                          |
| ---------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `BLEND_LIBRARY_PACKAGE_NAME` | `@juspay/blend-design-system` | The package name used in generated import statements. Override only if you have forked or renamed the Blend package. |

---

## Links

|                              |                                                                                                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Blend Design System (GitHub) | [github.com/juspay/blend-design-system](https://github.com/juspay/blend-design-system)                                             |
| Blend Design System (npm)    | [npmjs.com/package/@juspay/blend-design-system](https://www.npmjs.com/package/@juspay/blend-design-system)                         |
| MCP Server (GitHub)          | [github.com/juspay/blend-design-system/tree/dev/packages/mcp](https://github.com/juspay/blend-design-system/tree/dev/packages/mcp) |
| MCP Server (npm)             | [npmjs.com/package/blend-ui-mcp](https://www.npmjs.com/package/blend-ui-mcp)                                                       |
| Model Context Protocol       | [modelcontextprotocol.io](https://modelcontextprotocol.io)                                                                         |
| Issues                       | [github.com/juspay/blend-design-system/issues](https://github.com/juspay/blend-design-system/issues)                               |

---

## License

MIT — see [LICENSE](https://github.com/juspay/blend-design-system/blob/main/LICENSE).
