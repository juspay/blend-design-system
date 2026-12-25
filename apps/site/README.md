# Blend Playground

Every Blend component on its own page: a live preview, with controls for its
props underneath. The site runs against the library source in
`packages/blend/lib`, so edits there hot-reload here.

```bash
pnpm --filter site dev
```

## Using it

- **V1 / V2** in the top strip switches component sets. It opens the same
  component in the other set when there is one.
- **Controls** change the preview. Using the component in the preview changes the
  controls too. Filter the props by name, or show only those in use; a changed
  prop has its own reset.
- **Presets** load a ready-made state, such as an error or infinite scroll.
- **Code** shows a complete example for the current values. **Events** lists the
  handlers the component has called.
- Press `⌘K` or `Ctrl+K` to search the current set.
- Each page has its own address, such as `#/v2/ButtonV2`.

A component belongs to the set whose heading it sits under in
`packages/blend/lib/main.ts`.

## Adding a component

1. Add a row to `src/catalog.ts`. The sidebar, search and overview read from it.
2. Add `src/playgrounds/<v1 or v2>/<Name>.tsx`, where `<Name>` is the exported
   name:

```tsx
export default definePlayground<SwitchV2Props>({
    name: 'SwitchV2',
    component: SwitchV2,
    initial: { checked: false, label: 'Live mode' },
    controls: {
        label: text('Content'),
        checked: toggle('State'),
        slot: slotObject('Slots'),
        // ...one entry for every other prop
    },
    bind: { onCheckedChange: (checked) => ({ checked }) },
})
```

Every prop needs a control, or `omit` with a reason, which the page shows to
readers. Leave one out and the typecheck fails, so a prop added to the library
has to be dealt with here too. Standard HTML attributes are optional.

| Control                       | For                                                 |
| ----------------------------- | --------------------------------------------------- |
| `text`, `number`, `toggle`    | Strings, numbers and booleans                       |
| `options`                     | An enum, passed as `{ SwitchSize }`, or a union     |
| `slot`, `slotObject`          | Elements such as icons and tags                     |
| `list`, `date`, `json`        | String lists, dates, and plain data such as `items` |
| `choices`                     | Ready-made functions, offered by name               |
| `texts`, `numbers`, `toggles` | Several plain controls at once                      |

The helpers are documented in `src/engine/definePlayground.ts`. For a component
with several parts, such as `TabsV2` or `DrawerV2`, look at its page for how to
use `render` and `code`.

## Rules

- **Blend only.** Lint rejects raw HTML elements and `className`. Use `Block` and
  `Text` for layout.
- **Import from the package.** The few things Blend does not export, such as
  `Block` and `Text`, come from `src/lib/blendInternals.ts`. Lint rejects any
  other import from the library's source.
- **Translations live in `src/i18n`**, one file per language, and download only
  when someone picks that language.
- **A reset is needed.** Blend ships none, so `src/index.css` clears the
  browser's default margins, list indents, link underlines and input borders.
- **V1 previews stay light**, because most V1 components have no dark mode.

## Checks

The build also compiles every code sample the site can show. Run that alone with
`pnpm --filter site check:samples`.

```bash
pnpm --filter site build
```

```bash
pnpm --filter site lint
```
