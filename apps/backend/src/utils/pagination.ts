export const MAX_PAGE_SIZE = 100

const toInteger = (value: unknown): number | null => {
    if (typeof value !== 'string' && typeof value !== 'number') return null
    const parsed = parseInt(String(value), 10)
    return Number.isNaN(parsed) ? null : parsed
}

/**
 * Parses a `limit` query value into 1..max (CWE-400). Unparseable, zero and
 * missing values fall back to the endpoint default.
 */
export const parseLimit = (
    value: unknown,
    defaultLimit: number,
    max: number = MAX_PAGE_SIZE
): number => {
    const parsed = toInteger(value) || defaultLimit
    return Math.min(Math.max(parsed, 1), max)
}

export const parsePage = (value: unknown): number =>
    Math.max(toInteger(value) || 1, 1)
