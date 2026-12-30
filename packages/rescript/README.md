# ReScript Blend Design System

Fully typed, production-ready ReScript bindings for [@juspay/blend-design-system](https://www.npmjs.com/package/@juspay/blend-design-system).

This package bridges the Blend Design System (authored in React/TS) and your ReScript codebase by exposing strict, type-safe interfaces for the components. The bindings are generated **deterministically** from Blend's shipped TypeScript declarations by [@juspay/rescript-bindgen](https://www.npmjs.com/package/@juspay/rescript-bindgen) — no hand-editing, no AI, no guesswork.

## 📦 Installation

```bash
npm install @juspay/rescript-blend
```

`@juspay/blend-design-system` ships as a **bundled runtime dependency** — you don't install or manage it directly; the matching version comes in automatically (see 1:1 versioning below). You only need to provide the ReScript toolchain to compile the bindings — the ReScript compiler (`rescript >= 12.0.0`), `@rescript/react`, and `rescript-webapi` — plus `react` / `react-dom` at runtime. These stay **peer dependencies** so your app controls the single copy.

> **1:1 Versioning**
> `@juspay/rescript-blend@X` ships the bindings for `@juspay/blend-design-system@X` — the version numbers match exactly. To find the right Blend version for a release, just read this package's version. A binding-only re-release for an unchanged Blend version (e.g. a generator upgrade) uses a `-N` suffix: `0.0.36` → `0.0.36-1`.

> **Note:** This package ships ReScript source files (`.res`/`.resi`) only. The matching `.js` is emitted by your own ReScript build.

## ⚙️ Configuration

In your project's `rescript.json`, add `@juspay/rescript-blend` to `dependencies`:

```json
{
    "dependencies": [
        "@rescript/react",
        "rescript-webapi",
        "@juspay/rescript-blend"
    ]
}
```

`rescript-webapi` is required because some component props are typed with `Webapi.*` (e.g. `File` / `FileList`).

## 🚀 Usage

All modules are namespaced under `RescriptBlend`. Access them with qualified names or `open` the module. Components come in two shapes depending on their upstream signature:

- **Record props** (components that extend HTML attributes, e.g. `Button`) — props are a record type spread from `HtmlAttrs`.
- **Labeled args** (e.g. `Accordion`, `Alert`) — props are labeled arguments.

Both are written the same way in JSX:

```rescript
@react.component
let make = () => {
  open RescriptBlend

  <Accordion isMultiple=true defaultValue={CommonTypes.Str("panel-1")}>
    <Button text="Continue" buttonType=ButtonSharedTypes.Primary disabled=false />
  </Accordion>
}
```

Shared enums and union types live in dedicated modules (`ButtonSharedTypes`, `AccordionTypes`, `CommonTypes`, …) and are referenced qualified, e.g. `ButtonSharedTypes.Primary` or `CommonTypes.Str("panel-1")`.

### Sub-components

Sub-components are exposed as their own top-level modules (the generator flattens the export surface), e.g. `AccordionItem`:

```rescript
open RescriptBlend

<Accordion>
  <AccordionItem value="1" title="Title"> {React.string("Content")} </AccordionItem>
</Accordion>
```

The exact prop surface for every component is the source of truth — read the component's `.res` file under `src/`.

## 🔧 How it is generated (maintainers)

Blend developers do nothing here. They change `packages/blend` and raise a normal PR.

| When                    | What happens                                                                                                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| PR, or merge to `dev`   | CI generates and compiles the bindings, reports removed type paths, and publishes a preview package. Problems do not block; they get a PR comment. |
| **Publish to NPM** runs | The bindings are generated again and published with blend, at the same version. Problems stop the release.                                         |
| 1st and 15th            | A workflow checks for a newer `@juspay/rescript-bindgen`, tests it, and links a PR.                                                                |

`src/` is never committed or edited by hand. The one hand-written module, `HighchartTypes`, lives in `static/` and is copied in. Type names have to stay stable for ReScript apps, so each run starts from the newest `@juspay/rescript-blend` on npm, including its `src/.bindgen-manifest.json`, and generates on top of it. Fix wrong bindings in `@juspay/rescript-bindgen`.

This folder is outside the pnpm workspace and has its own `package-lock.json`. Linking blend through the workspace resolves a different Highcharts version, which changes the generated types.

```bash
pnpm --filter @juspay/blend-design-system build
pnpm rescript:generate
```

When a PR has a problem, CI generates the bindings for its base branch too, so a PR is not blamed for what an earlier one changed.

The check covers top-level modules, types and functions. It does not look inside nested modules or at changed fields.

The bindings are written to `packages/rescript/src`, and the comparison with the published version to `packages/rescript/.work/report.md`.
