/**
 * Drops a trailing `!important` from a select border token.
 *
 * The default tokens no longer carry it, but token files pulled with the CLI
 * before that change still do. Left in, an idle border would beat the hover,
 * focus and error borders, and a grouped select would keep the edge it shares
 * with its neighbour.
 */
export const stripImportant = <T>(value: T): T =>
    typeof value === 'string'
        ? (value.replace(/!important\s*$/i, '').trimEnd() as T)
        : value
