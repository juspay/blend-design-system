import type {
    ElementType,
    HTMLAttributes,
    ReactElement,
    ReactNode,
} from 'react'
import type { SlotName } from './slots'

export const CONTROL_GROUPS = [
    'Content',
    'Appearance',
    'State',
    'Behaviour',
    'Layout',
    'Slots',
    'Data',
] as const

export type ControlGroup = (typeof CONTROL_GROUPS)[number]

/** Records a call in the Events tab. */
export type Emit = (handler: string) => (...args: unknown[]) => void

type Convert = {
    /** Turns the control's value into the prop's value. */
    as?: (value: never, emit: Emit) => unknown
    /**
     * Source for the converted value. Gets the input already printed as source
     * (quoted, escaped), so it only has to be placed.
     */
    asCode?: (code: string) => string
    /** Names `asCode` uses that must be imported from Blend. */
    imports?: string[]
}

export type Option = {
    id: string
    label: string
    value: unknown
    code: string
    imports?: string[]
}

/**
 * Which enum a JSON property holds, by property name. JSON can only carry the
 * plain string, so the generated code needs this to print the enum member.
 */
type JsonEnums = Record<string, Record<string, object>>

type ControlSpec =
    | { kind: 'text'; isLong?: boolean }
    | { kind: 'number'; min?: number; max?: number; step?: number }
    | { kind: 'toggle' }
    | { kind: 'options'; options: Option[]; enumName?: string }
    | { kind: 'list' }
    | { kind: 'date' }
    | { kind: 'slot' }
    | { kind: 'json'; enums?: JsonEnums }

export type FieldControl = ControlSpec &
    Convert & {
        group: ControlGroup
        /** Shown under the input, for a prop that only applies sometimes. */
        hint?: string
        /** Other attributes the code needs whenever this prop is set. */
        companions?: Record<string, string>
    }
export type OmittedProp = { kind: 'omit'; reason: string }
export type AnyControl = FieldControl | OmittedProp

/** `Value` exists only for the type checker: it ties a control to its prop. */
export type Control<Value> = AnyControl & { readonly valueType?: Value }

type ConvertOptions<Input, Output> = {
    as: (value: Input, emit: Emit) => Output
    asCode: (code: string) => string
    imports?: string[]
}

const field = <Value>(
    group: ControlGroup,
    spec: ControlSpec,
    convert?: object
): Control<Value> => ({ group, ...spec, ...convert }) as Control<Value>

// The factories below are overloaded rather than given a default type
// argument: TypeScript would infer that argument from the prop being assigned
// to, and a `toggle` would then pass as the control for a string.

type TextOptions = { isLong?: boolean }

export function text(
    group: ControlGroup,
    options?: TextOptions
): Control<string>
export function text<Output>(
    group: ControlGroup,
    options: TextOptions & ConvertOptions<string, Output>
): Control<Output>
export function text(
    group: ControlGroup,
    { isLong, ...convert }: TextOptions = {}
): Control<never> {
    return field(group, { kind: 'text', isLong }, convert)
}

type NumberOptions = { min?: number; max?: number; step?: number }

export function number(
    group: ControlGroup,
    options?: NumberOptions
): Control<number>
export function number<Output>(
    group: ControlGroup,
    options: NumberOptions & ConvertOptions<number, Output>
): Control<Output>
export function number(
    group: ControlGroup,
    { min, max, step, ...convert }: NumberOptions = {}
): Control<never> {
    return field(group, { kind: 'number', min, max, step }, convert)
}

export function toggle(group: ControlGroup): Control<boolean>
export function toggle<Output>(
    group: ControlGroup,
    convert: ConvertOptions<boolean, Output>
): Control<Output>
export function toggle(group: ControlGroup, convert?: object): Control<never> {
    return field(group, { kind: 'toggle' }, convert)
}

export const list = (group: ControlGroup) =>
    field<string[]>(group, { kind: 'list' })

export const date = (group: ControlGroup) =>
    field<Date>(group, { kind: 'date' })

/**
 * Edited as JSON, so it suits `items`, `columns` and other plain data. Its
 * type is not checked against the prop; `initial` is.
 */
export const json = (
    group: ControlGroup,
    {
        enums,
        ...convert
    }: Partial<ConvertOptions<never, unknown>> & { enums?: JsonEnums } = {}
): Control<never> => field(group, { kind: 'json', enums }, convert)

export function slot(group: ControlGroup): Control<ReactElement>
export function slot<Output>(
    group: ControlGroup,
    convert: {
        as: (node: ReactElement, emit: Emit) => Output
        asCode: (code: string) => string
        imports?: string[]
    }
): Control<Output>
export function slot(group: ControlGroup, convert?: object): Control<never> {
    return field(group, { kind: 'slot' }, convert)
}

/** `{ slot: node }`, the shape most V2 components use for a slot. */
export const slotObject = (group: ControlGroup) =>
    slot(group, {
        as: (node) => ({ slot: node }),
        asCode: (code) => `{ slot: ${code} }`,
    })

export const withHint = <Value>(
    control: Control<Value>,
    hint: string
): Control<Value> => ({ ...control, hint }) as Control<Value>

export const omit = (reason: string): Control<never> => ({
    kind: 'omit',
    reason,
})

const toLabel = (key: string) => {
    // Sizes such as `SM` read better as they are.
    if (key.length <= 2) return key.toUpperCase()
    const words = key.toLowerCase().replaceAll('_', ' ')
    return words.charAt(0).toUpperCase() + words.slice(1)
}

/**
 * Takes a union's members, or an enum wrapped as `{ ButtonV2Type }` so the
 * generated code can name it.
 */
export function options<const Value extends string | number>(
    group: ControlGroup,
    values: readonly Value[]
): Control<Value>
export function options<const Value extends string | number, Output>(
    group: ControlGroup,
    values: readonly Value[],
    convert: ConvertOptions<Value, Output>
): Control<Output>
export function options<Enum extends Record<string, string | number>>(
    group: ControlGroup,
    wrapped: Record<string, Enum>
): Control<Enum[keyof Enum]>
export function options<Enum extends Record<string, string | number>, Output>(
    group: ControlGroup,
    wrapped: Record<string, Enum>,
    convert: ConvertOptions<Enum[keyof Enum], Output>
): Control<Output>
export function options(
    group: ControlGroup,
    source: readonly (string | number)[] | Record<string, object>,
    convert?: object
): Control<never> {
    if (Array.isArray(source)) {
        return field(
            group,
            {
                kind: 'options',
                options: source.map((value) => ({
                    id: String(value),
                    label: String(value),
                    value,
                    code:
                        typeof value === 'string'
                            ? `'${value}'`
                            : String(value),
                })),
            },
            convert
        )
    }
    const [[enumName, members]] = Object.entries(source)
    return field(
        group,
        {
            kind: 'options',
            enumName,
            options: Object.entries(members)
                // Numeric enums also map back from value to name.
                .filter(([key]) => Number.isNaN(Number(key)))
                .map(([key, value]) => ({
                    id: key,
                    label: toLabel(key),
                    value,
                    code: `${enumName}.${key}`,
                })),
        },
        convert
    )
}

type Choice<Value> = { value: Value; code: string; imports?: string[] }

/**
 * Named, ready-made values with their source, for props that take a function
 * or an element and so cannot be typed into a control.
 */
export const choices = <Value>(
    group: ControlGroup,
    source: Record<string, Choice<Value>>
): Control<Value> =>
    field(group, {
        kind: 'options',
        options: Object.entries(source).map(([label, choice]) => ({
            id: label,
            label,
            ...choice,
        })),
    })

const forEachName = <Name extends string, Value>(
    names: readonly Name[],
    create: () => Control<Value>
) =>
    Object.fromEntries(names.map((name) => [name, create()])) as Record<
        Name,
        Control<Value>
    >

/** Several plain controls of one kind, to spread into `controls`. */
export const texts = <const Name extends string>(
    group: ControlGroup,
    names: readonly Name[]
) => forEachName(names, () => text(group))

export const numbers = <const Name extends string>(
    group: ControlGroup,
    names: readonly Name[]
) => forEachName(names, () => number(group, { min: 0 }))

export const toggles = <const Name extends string>(
    group: ControlGroup,
    names: readonly Name[]
) => forEachName(names, () => toggle(group))

/** `{ show: true, message }`, the shape V2 inputs use for an error. */
export const errorMessage = (group: ControlGroup) =>
    text(group, {
        as: (message) => ({ show: true, message }),
        asCode: (code) => `{ show: true, message: ${code} }`,
    })

/**
 * An action button, edited by its label: `{ text, onClick }`. Some components
 * call the label `label` instead.
 */
export function action(
    group: ControlGroup,
    prop: string
): Control<{ text: string; onClick: () => void }>
export function action(
    group: ControlGroup,
    prop: string,
    key: 'label'
): Control<{ label: string; onClick: () => void }>
export function action(
    group: ControlGroup,
    prop: string,
    key: 'text' | 'label' = 'text'
): Control<never> {
    return text(group, {
        as: (value, emit) => ({
            [key]: value,
            onClick: emit(`${prop}.onClick`),
        }),
        asCode: (code) => `{ ${key}: ${code}, onClick: () => {} }`,
    }) as Control<never>
}

/** `{ show: true }`, the shape most V2 components use for a skeleton. */
export const showObject = (group: ControlGroup) =>
    toggle(group, {
        as: (show) => ({ show }),
        asCode: (code) => `{ show: ${code} }`,
    })

type EventKey<Props> = Extract<keyof Props, `on${Capitalize<string>}`>

type OwnKey<Props, Host> = Exclude<
    keyof Props,
    keyof Host | EventKey<Props> | 'key' | 'ref'
>

type Controls<Props, Host> = {
    [Key in OwnKey<Props, Host>]-?: Control<NonNullable<Props[Key]>>
} & {
    [Key in Exclude<
        keyof Props,
        OwnKey<Props, Host> | EventKey<Props>
    >]?: Control<NonNullable<Props[Key]>>
}

/** What the controls hold, before `as` turns it into the prop's value. */
type Values<Props> = {
    [Key in keyof Props]?: Props[Key] | SlotName | string | boolean
}

type Handler<Props, Key extends keyof Props> =
    NonNullable<Props[Key]> extends (...args: infer Args) => unknown
        ? (...args: Args) => Values<Props>
        : never

type Definition<Props, Host> = {
    /** The name consumers import. */
    name: string
    component: ElementType
    /** Values the page opens with. They are always passed to the component. */
    initial: Values<Props>
    /** The component's own defaults. Shown in controls, never passed. */
    defaults?: Values<Props>
    controls: Controls<Props, Host>
    /** Handlers that write back to the controls, so both stay in step. */
    bind?: { [Key in EventKey<Props>]?: Handler<Props, Key> }
    /** Other handlers to log. */
    events?: readonly EventKey<Props>[]
    presets?: Record<string, Values<Props>>
    /** For components that need a trigger or children around them. */
    render?: (props: Props, set: (values: Values<Props>) => void) => ReactNode
    /** How wide the component may grow in the preview. */
    previewWidth?: string
    code?: Omit<PlaygroundCode, 'props'> & {
        props?: Partial<Record<keyof Props, string>>
    }
}

/** What `setup` and `render` can use to print the current values. */
export type CodePrinter = {
    /** Source for one prop's current value, or `undefined` if it is not set. */
    value: (prop: string) => string | undefined
    /** An element with those of the listed props that are set. */
    tag: (name: string, props?: readonly string[], children?: string) => string
}

export type PlaygroundCode = {
    /** Statements before `return`, such as `useState` calls. */
    setup?: string | ((print: CodePrinter) => string)
    /** Props printed as expressions instead of their current value. */
    props?: Record<string, string>
    /** Extra names imported from Blend. */
    imports?: string[]
    wrap?: (element: string) => string
    /** Prints the whole element, for pages that span several components. */
    render?: (print: CodePrinter) => string
}

/** `code` for a controlled prop: a `useState` pair starting at its value. */
export const controlledCode = (
    prop: string,
    handler: string,
    { type, onChange }: { type?: string; onChange?: string } = {}
): Pick<PlaygroundCode, 'setup' | 'props'> => {
    const setter = `set${prop.charAt(0).toUpperCase()}${prop.slice(1)}`
    return {
        setup: ({ value }) =>
            `const [${prop}, ${setter}] = useState${type ? `<${type}>` : ''}(${value(prop) ?? ''})`,
        props: { [prop]: prop, [handler]: onChange ?? setter },
    }
}

export type PlaygroundValues = Record<string, unknown>

/** A definition with its prop types erased, as the page consumes it. */
export type Playground = {
    name: string
    component: ElementType
    initial: PlaygroundValues
    defaults: PlaygroundValues
    controls: Record<string, AnyControl>
    bind: Record<string, (...args: unknown[]) => PlaygroundValues>
    events: readonly string[]
    presets: Record<string, PlaygroundValues>
    render?: (
        props: PlaygroundValues,
        set: (values: PlaygroundValues) => void
    ) => ReactNode
    previewWidth?: string
    code: PlaygroundCode
}

/**
 * Describes one component's page. Every prop beyond the `Host` element's
 * standard attributes needs a control, or `omit` with a reason, so a prop added
 * to the library fails the typecheck here until someone handles it.
 */
export const definePlayground = <Props, Host = HTMLAttributes<HTMLElement>>(
    definition: Definition<Props, Host>
): Playground =>
    ({
        defaults: {},
        bind: {},
        events: [],
        presets: {},
        code: {},
        ...definition,
    }) as unknown as Playground
