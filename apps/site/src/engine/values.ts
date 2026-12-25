import type {
    Emit,
    FieldControl,
    Playground,
    PlaygroundValues,
} from './definePlayground'
import { getSlot } from './slots'

export const getFields = (playground: Playground) =>
    Object.entries(playground.controls).filter(
        (entry): entry is [string, FieldControl] => entry[1].kind !== 'omit'
    )

export const getOmitted = (playground: Playground) =>
    Object.entries(playground.controls).flatMap(([name, control]) =>
        control.kind === 'omit' ? [{ name, reason: control.reason }] : []
    )

const isEmpty = (value: unknown) =>
    value === undefined || value === '' || value === false

/**
 * Drops values that match what the component does anyway, so the preview gets
 * (and the code shows) only props someone would write. Props in `initial` are
 * kept: dropping `checked={false}` would make the component uncontrolled.
 */
export const applyValues = (
    playground: Playground,
    current: PlaygroundValues,
    changes: PlaygroundValues
): PlaygroundValues => {
    const next = { ...current, ...changes }
    for (const name of Object.keys(changes)) {
        if (name in playground.initial) continue
        const isDefault =
            name in playground.defaults
                ? Object.is(next[name], playground.defaults[name])
                : isEmpty(next[name])
        if (isDefault) delete next[name]
    }
    return next
}

type Convert = (value: unknown, emit: Emit) => unknown

const resolveProp = (control: FieldControl, value: unknown, emit: Emit) => {
    const input = control.kind === 'slot' ? getSlot(value)?.node : value
    if (input === undefined || (input === '' && control.as)) return undefined
    return control.as ? (control.as as Convert)(input, emit) : input
}

export const resolveProps = (
    playground: Playground,
    values: PlaygroundValues,
    emit: Emit,
    set: (values: PlaygroundValues) => void
): PlaygroundValues => {
    const props: PlaygroundValues = {}
    for (const [name, control] of getFields(playground)) {
        const prop = resolveProp(control, values[name], emit)
        if (prop !== undefined) props[name] = prop
    }
    for (const name of playground.events) props[name] = emit(name)
    for (const [name, handler] of Object.entries(playground.bind)) {
        props[name] = (...args: unknown[]) => {
            emit(name)(...args)
            set(handler(...args))
        }
    }
    return props
}
