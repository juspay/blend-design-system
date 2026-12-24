import type { Playground } from './engine/definePlayground'

export const COMPONENT_SETS = ['v1', 'v2'] as const
export type ComponentSet = (typeof COMPONENT_SETS)[number]

type Row = {
    /** Exported names. A row with both links the two pages to each other. */
    v1?: string
    v2?: string
    description: string
    /** Other names people search for. */
    keywords?: string
}

/**
 * Every public component. A component belongs to the set whose heading it sits
 * under in `packages/blend/lib/main.ts`.
 */
const ROWS = {
    Actions: [
        {
            v1: 'Button',
            v2: 'ButtonV2',
            description: 'Triggers an action, with loading and icon slots.',
        },
        {
            v1: 'ButtonGroup',
            v2: 'ButtonGroupV2',
            description: 'Joins related buttons into one control.',
        },
        {
            v1: 'Menu',
            v2: 'MenuV2',
            description: 'A list of actions opened from a trigger.',
            keywords: 'dropdown context',
        },
    ],
    Inputs: [
        {
            v1: 'ChatInput',
            v2: 'ChatInputV2',
            description: 'A message box with attachments and suggestions.',
            keywords: 'message prompt',
        },
        {
            v1: 'DropdownInput',
            description: 'A text field with a select attached.',
            keywords: 'phone country code',
        },
        {
            v1: 'MultiValueInput',
            v2: 'MultiValueInputV2',
            description: 'Collects several typed values as tags.',
            keywords: 'chips tokens',
        },
        {
            v1: 'NumberInput',
            v2: 'NumberInputV2',
            description: 'A number with limits and steps.',
        },
        {
            v1: 'OTPInput',
            v2: 'OTPInputV2',
            description: 'One box per digit, for verification codes.',
            keywords: 'pin code',
        },
        {
            v1: 'SearchInput',
            v2: 'SearchInputV2',
            description: 'A search field that can be cleared.',
        },
        {
            v1: 'Slider',
            description: 'Picks a value or range by dragging.',
            keywords: 'range',
        },
        {
            v1: 'TextArea',
            v2: 'TextAreaV2',
            description: 'Multi-line text.',
        },
        {
            v1: 'TextInput',
            v2: 'TextInputV2',
            description: 'Single-line text, with label, hint and error.',
        },
        {
            v1: 'UnitInput',
            description: 'A number beside a fixed unit, such as ₹ or kg.',
        },
        {
            v1: 'Upload',
            v2: 'UploadV2',
            description: 'Drop or browse for files, with validation.',
            keywords: 'file dropzone attachment',
        },
    ],
    Selection: [
        {
            v1: 'Checkbox',
            v2: 'CheckboxV2',
            description: 'Turns independent options on or off.',
        },
        {
            v1: 'MultiSelect',
            v2: 'MultiSelectV2',
            description: 'Picks several options from a menu.',
            keywords: 'dropdown combobox',
        },
        {
            v2: 'MultiSelectListV2',
            description: 'A multi-select list shown in the page, not a menu.',
        },
        {
            v1: 'Radio',
            v2: 'RadioV2',
            description: 'Picks one option when all should stay visible.',
        },
        {
            v2: 'SelectListV2',
            description: 'A single-select list shown in the page, not a menu.',
        },
        {
            v1: 'SingleSelect',
            v2: 'SingleSelectV2',
            description: 'Picks one option from a menu.',
            keywords: 'dropdown combobox',
        },
        {
            v1: 'Switch',
            v2: 'SwitchV2',
            description: 'Turns one setting on or off, right away.',
            keywords: 'toggle',
        },
    ],
    'Date and time': [
        {
            v1: 'DateRangePicker',
            description: 'Picks a start and end date, with presets.',
            keywords: 'calendar',
        },
        {
            v1: 'SingleDatePicker',
            description: 'Picks one day, month or year.',
            keywords: 'calendar',
        },
        {
            v1: 'TimePicker',
            description: 'Picks a time in 12 or 24-hour format.',
            keywords: 'clock',
        },
    ],
    Navigation: [
        {
            v1: 'Breadcrumb',
            v2: 'BreadcrumbV2',
            description: 'Shows where a page sits, with links back up.',
        },
        {
            v1: 'Directory',
            description: 'The nested navigation list used in sidebars.',
            keywords: 'tree',
        },
        {
            v1: 'Sidebar',
            v2: 'SidebarV2',
            description: 'An app shell with navigation down the side.',
        },
        {
            v2: 'SidebarV3',
            description: 'An app shell with a strip across the top.',
        },
        {
            v1: 'Stepper',
            v2: 'StepperV2',
            description: 'Shows progress through a multi-step flow.',
            keywords: 'wizard',
        },
        {
            v1: 'Tabs',
            v2: 'TabsV2',
            description: 'Switches between views of the same page.',
        },
        {
            v1: 'Topbar',
            v2: 'TopbarV2',
            description: 'The bar across the top of an app.',
        },
    ],
    Overlays: [
        {
            v1: 'Drawer',
            v2: 'DrawerV2',
            description: 'A panel that slides in from an edge.',
            keywords: 'sheet side panel',
        },
        {
            v1: 'Modal',
            v2: 'ModalV2',
            description: 'Interrupts the page for a decision or short task.',
            keywords: 'dialog',
        },
        {
            v1: 'Popover',
            v2: 'PopoverV2',
            description: 'Rich content anchored to a trigger.',
        },
        {
            v1: 'Tooltip',
            v2: 'TooltipV2',
            description: 'A short hint on hover or focus.',
            keywords: 'hint',
        },
    ],
    Feedback: [
        {
            v1: 'Alert',
            v2: 'AlertV2',
            description: 'An inline message that stays in the page.',
            keywords: 'banner',
        },
        {
            v2: 'EmptyState',
            description: 'Explains why a view is empty and what to do next.',
        },
        {
            v1: 'ProgressBar',
            v2: 'ProgressBarV2',
            description: 'How far a task has got, as a bar or ring.',
            keywords: 'loading',
        },
        {
            v1: 'Skeleton',
            description: 'Holds the layout while content loads.',
            keywords: 'loading placeholder shimmer',
        },
        {
            v1: 'Snackbar',
            v2: 'SnackbarV2',
            description: 'A brief message that dismisses itself.',
            keywords: 'toast notification',
        },
        {
            v2: 'Spinner',
            description: 'Shows work in progress with no known end.',
            keywords: 'loading loader',
        },
    ],
    'Data display': [
        {
            v1: 'Accordion',
            v2: 'AccordionV2',
            description: 'Sections that expand one at a time or together.',
            keywords: 'collapse faq',
        },
        {
            v1: 'Avatar',
            v2: 'AvatarV2',
            description: 'A person or team, as a photo or initials.',
            keywords: 'user profile',
        },
        {
            v1: 'AvatarGroup',
            description: 'Overlapping avatars with an overflow count.',
        },
        {
            v1: 'Badge',
            description: 'A count or dot, alone or on another element.',
            keywords: 'notification dot',
        },
        {
            v1: 'Card',
            v2: 'CardV2',
            description: 'Groups related content and its actions.',
        },
        {
            v1: 'Charts',
            v2: 'ChartV2',
            description: 'Line, bar, pie and other charts.',
            keywords: 'graph highcharts',
        },
        {
            v1: 'CodeBlock',
            description: 'Read-only code with highlighting and diffs.',
        },
        {
            v1: 'CodeEditor',
            v2: 'CodeEditorV2',
            description: 'An editable code field, built on Monaco.',
        },
        {
            v1: 'DataTable',
            description: 'Sortable, filterable rows with typed columns.',
            keywords: 'grid',
        },
        {
            v1: 'KeyValuePair',
            v2: 'KeyValuePairV2',
            description: 'A label and its value, stacked or inline.',
        },
        {
            v1: 'SplitTag',
            description: 'Two tags joined, such as a label and a count.',
        },
        {
            v1: 'StatCard',
            v2: 'StatCardV2',
            description: 'One metric, with its change or trend.',
            keywords: 'kpi metric',
        },
        {
            v1: 'Tag',
            v2: 'TagV2',
            description: 'Labels an item with a status or category.',
            keywords: 'chip pill label status',
        },
        {
            v2: 'TagGroupV2',
            description: 'Joins related tags.',
        },
        {
            v2: 'Timeline',
            description: 'Events in order, with status and detail.',
        },
        {
            v2: 'TruncatedTextWithTooltipV2',
            description: 'Cuts long text and shows the rest in a tooltip.',
        },
        {
            v1: 'VirtualList',
            description: 'Renders only the visible rows of a long list.',
        },
    ],
} satisfies Record<string, Row[]>

export type Category = keyof typeof ROWS
export const CATEGORIES = Object.keys(ROWS) as Category[]

export type CatalogEntry = {
    name: string
    set: ComponentSet
    category: Category
    description: string
    keywords?: string
    /** The same component in the other set. */
    counterpart?: string
}

export const CATALOG: CatalogEntry[] = CATEGORIES.flatMap((category) =>
    ROWS[category].flatMap(({ v1, v2, description, keywords }: Row) => [
        ...(v1
            ? [
                  {
                      name: v1,
                      set: 'v1' as const,
                      category,
                      description,
                      keywords,
                      counterpart: v2,
                  },
              ]
            : []),
        ...(v2
            ? [
                  {
                      name: v2,
                      set: 'v2' as const,
                      category,
                      description,
                      keywords,
                      counterpart: v1,
                  },
              ]
            : []),
    ])
)

export const findEntry = (set: ComponentSet, name: string) =>
    CATALOG.find((entry) => entry.set === set && entry.name === name)

export const toHref = (set: ComponentSet, name?: string) =>
    name ? `#/${set}/${name}` : `#/${set}`

export const otherSet = (set: ComponentSet): ComponentSet =>
    set === 'v1' ? 'v2' : 'v1'

/** Entries in one set where every word of the query appears somewhere. */
export const searchEntries = (set: ComponentSet, query: string) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return CATALOG.filter((entry) => {
        if (entry.set !== set) return false
        const haystack =
            `${entry.name} ${entry.name.replace(/(?<=[a-z])(?=[A-Z])/g, ' ')} ${entry.category} ${entry.description} ${entry.keywords ?? ''}`.toLowerCase()
        return words.every((word) => haystack.includes(word))
    })
}

const loaders = import.meta.glob<{ default: Playground }>(
    './playgrounds/v*/*.tsx'
)
const loaded = new Map<string, Promise<Playground>>()

/** The entry's playground, or `undefined` if it has not been written yet. */
export const loadPlayground = ({ set, name }: CatalogEntry) => {
    const path = `./playgrounds/${set}/${name}.tsx`
    const loader = loaders[path]
    if (!loader) return undefined
    // Cached because `use` needs the same promise on every render.
    let playground = loaded.get(path)
    if (!playground) {
        playground = loader().then((module) => module.default)
        loaded.set(path, playground)
    }
    return playground
}
