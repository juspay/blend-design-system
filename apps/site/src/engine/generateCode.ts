import type {
    AnyControl,
    CodePrinter,
    FieldControl,
    Playground,
    PlaygroundValues,
} from './definePlayground'
import { getSlot } from './slots'
import { getFields } from './values'

const INDENT = '    '
const MAX_WIDTH = 72

const indent = (code: string, depth = 1) =>
    code
        .split('\n')
        .map((line) => (line ? INDENT.repeat(depth) + line : line))
        .join('\n')

const quote = (value: string) => {
    const mark = value.includes("'") && !value.includes('"') ? '"' : "'"
    const escaped = value
        .replaceAll('\\', '\\\\')
        .replaceAll('\n', '\\n')
        .replaceAll(mark, `\\${mark}`)
    return `${mark}${escaped}${mark}`
}

const printKey = (key: string) =>
    /^[A-Za-z_$][\w$]*$/.test(key) ? key : quote(key)

const wrapList = (open: string, items: string[], close: string) => {
    if (items.length === 0) return `${open}${close}`
    const pad = open === '{' ? ' ' : ''
    const line = `${open}${pad}${items.join(', ')}${pad}${close}`
    if (line.length <= MAX_WIDTH && !line.includes('\n')) return line
    return `${open}\n${indent(items.join(',\n'))},\n${close}`
}

type PrintMember = (key: string, value: unknown) => string | undefined

/** `printMember` can take over properties that hold an enum's value. */
export const printValue = (
    value: unknown,
    printMember: PrintMember = () => undefined
): string => {
    if (typeof value === 'string') return quote(value)
    if (value instanceof Date) return `new Date('${value.toISOString()}')`
    if (Array.isArray(value)) {
        return wrapList(
            '[',
            value.map((item) => printValue(item, printMember)),
            ']'
        )
    }
    if (typeof value === 'object' && value !== null) {
        const entries = Object.entries(value).map(
            ([key, item]) =>
                `${printKey(key)}: ${printMember(key, item) ?? printValue(item, printMember)}`
        )
        return wrapList('{', entries, '}')
    }
    return String(value)
}

const printInput = (
    control: FieldControl,
    value: unknown,
    addImport: (name: string) => void
) => {
    if (control.kind === 'slot') return getSlot(value)?.code ?? 'null'
    if (control.kind === 'options') {
        const option = control.options.find((item) => item.value === value)
        if (option) {
            option.imports?.forEach(addImport)
            return option.code
        }
    }
    if (control.kind === 'json' && control.enums) {
        const { enums } = control
        return printValue(value, (key, item) => {
            if (!enums[key]) return undefined
            const [[enumName, members]] = Object.entries(enums[key])
            const member = Object.entries(members).find(
                ([, candidate]) => candidate === item
            )
            if (!member) return undefined
            addImport(enumName)
            return `${enumName}.${member[0]}`
        })
    }
    return printValue(value)
}

const printAttribute = (name: string, code: string) => {
    if (code === 'true') return name
    // JSX attributes have no escapes, so only plain text can drop the braces.
    const plain = /^(['"])([^"\\{}<>&]*)\1$/.exec(code)
    return plain ? `${name}="${plain[2]}"` : `${name}={${code}}`
}

const printCompanions = (control: AnyControl) =>
    control.kind === 'omit'
        ? []
        : Object.entries(control.companions ?? {}).map(([name, code]) =>
              printAttribute(name, code)
          )

const printChildren = (value: string) =>
    value === '' || /[{}<>&\\\n]/.test(value) ? `{${quote(value)}}` : value

const printImport = (names: Set<string>, source: string) =>
    names.size === 0
        ? []
        : [`import ${wrapList('{', [...names].sort(), '}')} from '${source}'`]

/** A complete, paste-ready file for the values currently in the controls. */
export const generateCode = (
    playground: Playground,
    values: PlaygroundValues
): string => {
    const { name, code } = playground
    const blend = new Set(code.render ? [] : [name])
    code.imports?.forEach((item) => blend.add(item))
    const icons = new Set<string>()
    const sources = new Map<string, string>()
    const importsByProp = new Map<string, string[]>()

    for (const [prop, control] of getFields(playground)) {
        const value = values[prop]
        if (value === undefined || (value === '' && control.as)) continue
        const names = [...(control.imports ?? [])]
        const input = printInput(control, value, (item) => names.push(item))
        sources.set(prop, control.asCode ? control.asCode(input) : input)
        if (control.kind === 'options' && control.enumName) {
            names.push(control.enumName)
        }
        importsByProp.set(prop, names)
    }

    /** Imports what a prop's source needs, once that source is printed. */
    const read = (prop: string) => {
        const source = sources.get(prop)
        if (source === undefined) return undefined
        importsByProp.get(prop)?.forEach((item) => blend.add(item))
        const control = playground.controls[prop]
        if (control.kind === 'slot') {
            const slot = getSlot(values[prop])
            slot?.imports.blend?.forEach((item) => blend.add(item))
            slot?.imports.icons?.forEach((item) => icons.add(item))
        }
        return source
    }

    const expressions = code.props ?? {}
    const print: CodePrinter = {
        value: read,
        tag: (tagName, props, children) => {
            const isListed = (prop: string) =>
                prop !== 'children' && (props?.includes(prop) ?? true)
            const attributes = [
                ...[...sources.keys()]
                    .filter((prop) => !(prop in expressions) && isListed(prop))
                    .flatMap((prop) => [
                        printAttribute(prop, read(prop) ?? ''),
                        ...printCompanions(playground.controls[prop]),
                    ]),
                ...Object.entries(expressions)
                    .filter(([prop]) => isListed(prop))
                    .map(([prop, source]) => printAttribute(prop, source)),
            ]
            const oneLine = [tagName, ...attributes].join(' ')
            const isShort =
                oneLine.length <= MAX_WIDTH && !oneLine.includes('\n')
            const opening = isShort
                ? `<${oneLine}`
                : `<${tagName}\n${indent(attributes.join('\n'))}\n`
            return children
                ? `${opening}>\n${indent(children)}\n</${tagName}>`
                : `${opening}${isShort ? ' ' : ''}/>`
        },
    }

    const printChildrenValue = () => {
        const control = playground.controls.children
        if (control?.kind === 'slot') return read('children')
        const value = values.children
        return typeof value === 'string' ? printChildren(value) : undefined
    }
    const children = expressions.children ?? printChildrenValue()
    const tag = code.render
        ? code.render(print)
        : print.tag(name, undefined, children)
    const element = code.wrap ? code.wrap(tag) : tag
    const statements =
        typeof code.setup === 'function' ? code.setup(print) : code.setup

    const setup = statements ? `${indent(statements)}\n\n` : ''
    const imports = [
        ...printImport(blend, '@juspay/blend-design-system'),
        ...printImport(icons, 'lucide-react'),
        ...(statements?.includes('useState')
            ? ["import { useState } from 'react'"]
            : []),
    ].join('\n')

    return `${imports}

export default function Example() {
${setup}${INDENT}return (
${indent(element, 2)}
${INDENT})
}`
}
