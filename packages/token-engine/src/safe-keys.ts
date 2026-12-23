/**
 * Brand configs are untrusted JSON (pulled from the Studio API or read from
 * disk). These keys resolve to inherited objects instead of token data, so
 * reading then writing through them would modify `Object.prototype` or `Object`
 * itself (CWE-1321). No valid token uses them.
 */
export function isUnsafeKey(key: string): boolean {
    return key === '__proto__' || key === 'prototype' || key === 'constructor'
}

export function hasOwn(object: object, key: string): boolean {
    return Object.prototype.hasOwnProperty.call(object, key)
}

/** Dot-paths of every unsafe key in a JSON value. */
export function findUnsafeKeyPaths(value: unknown, prefix = ''): string[] {
    if (!value || typeof value !== 'object') return []

    return Object.entries(value).flatMap(([key, child]) => {
        const path = prefix ? `${prefix}.${key}` : key
        return isUnsafeKey(key) ? [path] : findUnsafeKeyPaths(child, path)
    })
}
