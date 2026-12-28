/** The styled-components rules that apply to `element`, whitespace collapsed. */
const rulesOf = (element: Element): string[] =>
    Array.from(document.styleSheets)
        .flatMap((sheet) => Array.from(sheet.cssRules))
        .map((rule) => rule.cssText.replace(/\s+/g, ' '))
        .filter((text) =>
            Array.from(element.classList).some((name) =>
                new RegExp(`^\\.${name}(?![\\w-])`).test(text)
            )
        )

/**
 * Declarations emitted for `element`, for its base rule or for the selector
 * suffix given (`':hover'`, `'::placeholder'`). `undefined` when no such rule.
 */
export const declarationsOf = (
    element: Element,
    suffix = ''
): Record<string, string> | undefined => {
    const bodies = rulesOf(element)
        .map((text) => /^\.[\w-]+(.*?) \{(.*)\}$/.exec(text))
        .filter((match) => match !== null && match[1] === suffix)
        .map((match) => match![2])
    if (bodies.length === 0) return undefined

    const declarations: Record<string, string> = {}
    for (const declaration of bodies.join(';').split(';')) {
        const colon = declaration.indexOf(':')
        if (colon === -1) continue
        declarations[declaration.slice(0, colon).trim()] = declaration
            .slice(colon + 1)
            .trim()
    }
    return declarations
}
