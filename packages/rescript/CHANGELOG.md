# Changelog

All notable changes to this project are documented here. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); this project follows [SemVer](https://semver.org/).

## [Unreleased]

### Changed

- **BREAKING**: `@juspay/blend-design-system` is now a bundled **runtime `dependency`** (pinned exact, 1:1 with the bindings) instead of a **peer dependency**. Consumers install only `@juspay/rescript-blend` and receive the matching Blend version transitively — they no longer install or manage Blend themselves. `react` / `react-dom` and the ReScript toolchain (`rescript`, `@rescript/react`, `rescript-webapi`) remain peer dependencies so the app keeps a single copy. `scripts/generate.mjs --set-version` and `sync-bindings.yml` keep the `dependencies` pin in lockstep on every regeneration. _(Caveat: if a consumer also uses `@juspay/blend-design-system` directly, this can produce two copies at different versions — React context such as `ThemeProvider` does not cross copies. Intended for consumers who use the ReScript bindings exclusively.)_
- **BREAKING**: Bindings are now generated **deterministically** by [`@juspay/rescript-bindgen`](https://www.npmjs.com/package/@juspay/rescript-bindgen) instead of an LLM. Same Blend version → byte-identical output, no secrets, no network. The binding surface changes: richer record-props (`type props = {...HtmlAttrs.x}` + `React.component<props>`) and shared `*Types`/`CommonTypes`/`HtmlAttrs` modules referenced qualified. Consumers must update call sites.
- **BREAKING**: Re-adopted **1:1 versioning** — `@juspay/rescript-blend@X` ships bindings for `@juspay/blend-design-system@X`. Binding-only re-releases use a `-N` suffix (`0.0.36` → `0.0.36-1`).
- `sync-bindings.yml` now polls npm **daily** for a new stable Blend and regenerates deterministically (plus manual dispatch); no LLM secrets.
- `release.yml` publishes the `package.json` version directly (skipping if already on npm); **semantic-release removed**.

### Removed

- LLM generation: `scripts/generate-bindings.mjs`, `scripts/bindings-instructions.md`, `scripts/known-errors.md`, and the `@juspay/neurolink` / `dotenv` / `undici` dependencies and `LITELLM_*` / `TEST_KEY` secrets.
- `semantic-release` and all `@semantic-release/*` packages plus the embedded `release` config.
- `.github/workflows/release-mirror.yml` (superseded by the daily poll + deterministic generation).
- The `.failed.res` gates across CI/release (bindgen flags issues inline + in `src/_REPORT.md`; a broken component fails generation outright).

### Added

- `scripts/generate.mjs` — thin wrapper around the `@juspay/rescript-bindgen` CLI (`--blend`, `--set-version`, `--only`); writes `src/_REPORT.md`.
- `@juspay/rescript-bindgen` dev dependency.

## [1.0.0] — 2026-05-01

First stable release under the `@juspay/rescript-blend` package name. Marks the transition from upstream version mirroring to independent SemVer; the package is now versioned on its own cadence and pins the upstream `@juspay/blend-design-system` it was generated against.

### Changed

- **BREAKING**: Package renamed from `@subham_/rescript-blend` to `@juspay/rescript-blend`. Consumers must update their dependency.
- **BREAKING**: Abandoned 1:1 version mirroring with `@juspay/blend-design-system`. This package now follows independent SemVer; the bundled blend version is pinned in `dependencies` and bumped explicitly per release.
- `rescript.json` `name` aligned to `@juspay/rescript-blend` to match `package.json` and avoid ReScript package-resolution warnings.

### Added

- `.github/workflows/release-mirror.yml` — manual workflow that mirrors each `@juspay/blend-design-system` version (stable or pkg.pr.new URL) to a matching `@juspay/rescript-blend` release, with a `.d.ts`-diff safety net that opens a correction PR when `regenerate=no` is picked on a release that actually changed the public API. Preview versions (those with a `-preview.<sha>` suffix) additionally publish to `pkg.pr.new` so consumers can install a SHA-anchored URL alongside the npm prerelease tag. See #47 for the full design.
- `.github/workflows/ci.yml` — ReScript build validation on push/PR to `main`.
- `.github/workflows/publish-npm.yml` — NPM publish triggered by GitHub Releases, using OIDC trusted publishing.
- `.github/workflows/sync-bindings.yml` — manual binding regeneration against upstream `@juspay/blend-design-system`; rejects prerelease versions by default.
- `.github/CODEOWNERS`, PR/issue templates, `dependabot.yml`.
- `CONTRIBUTING.md` and this `CHANGELOG.md`.
- `package.json`: `files` allowlist, `engines.node >= 20`, `author`, `repository`, `bugs`, `homepage` metadata.
- `.nvmrc` pinning Node 20.

### Removed

- Committed build artifact `juspay-rescript-blend-0.1.0.tgz`.
- Stale `main: "index.js"` pointing at a non-existent file.
- Debug `console.log` in `scripts/generate-bindings.mjs` that leaked `TEST_KEY` to stdout.

## [0.0.37-beta.2] — 2026-04-23

### Changed

- **BREAKING**: Reset versioning strategy to mirror `@juspay/blend-design-system` versions exactly
- Package version now tracks upstream: `0.0.37-beta.2` ↔ `blend-design-system@0.0.37-beta.2`
- Deprecated all 0.1.x versions in favor of mirrored versioning
- Updated dependencies to match blend-design-system 0.0.37-beta.2

## [0.1.6] — 2026-04-23 (DEPRECATED)

Last version before version mirroring strategy. Deprecated in favor of 0.0.37-beta.2+.

## [0.1.2] — 2026-xx-xx (DEPRECATED)

Initial published version. See commit history for details. Deprecated.
