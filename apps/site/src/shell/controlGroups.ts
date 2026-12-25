import type { FieldControl } from '../engine/definePlayground'

export type Field = [name: string, control: FieldControl]
export type Group = { title: string; fields: Field[] }

export const isJson = ([, { kind }]: Field) => kind === 'json'

/** Controls too tall or wide to share a line with their name. */
export const needsOwnLine = (control: FieldControl) =>
    control.kind === 'list' || (control.kind === 'text' && control.isLong)

const getHeight = ({ fields }: Group) =>
    fields.reduce(
        (total, [, control]) => total + (needsOwnLine(control) ? 3 : 1),
        2
    )

/**
 * Splits the groups over two columns of about the same height. It works from
 * every field, so filtering never moves a group to the other side.
 */
export const toColumns = (groups: Group[]) => {
    const columns: [Group[], Group[]] = [[], []]
    const heights = [0, 0]
    for (const group of groups) {
        const shorter = heights[0] <= heights[1] ? 0 : 1
        columns[shorter].push(group)
        heights[shorter] += getHeight(group)
    }
    return columns.filter((column) => column.length > 0)
}
