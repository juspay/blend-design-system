# Accessibility reports (archive)

**These files are not a compliance statement.** They are handwritten
self-assessments, mostly of V1 components, kept for reference only. Nothing
checks them against the code, and some of their claims are known to be wrong.
Do not quote them as evidence that a component meets WCAG.

For example, the Upload report and seven V1 input reports say error messages use
`aria-live="polite"`. That attribute was removed in #1934.

## Why they are here

They used to live in `lib/components/*/accessibility/`, which is published to
npm, so unverified compliance claims shipped to every consumer (#1889). This
folder is outside `lib/` and `dist/`, so it is not published.

`scripts/check-a11y-reports.mjs` runs in `pnpm build` and fails if a report is
added back under `lib/`.

## What to use instead

The accessibility tests are the evidence for what a component does:
`__tests__/components/<Component>/<Component>.accessibility.test.tsx`. Run them
with `pnpm test:a11y`.

## Working with these files

- Each component has its own folder, and `shared/` holds the report generator,
  parsers and dashboard they use.
- They are not linted, type checked or tested in CI. They import components from
  `lib/`, so they can break when a V1 component changes or is removed. Delete a
  report when its component is removed.
- Do not import from this folder in `lib/`.
