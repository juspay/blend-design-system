import { BLEND_MESSAGES } from '@juspay/blend-design-system'
import type { BlendTranslate } from '../lib/blendInternals'

const ACCENTS: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
    A: 'Á',
    E: 'É',
    I: 'Í',
    O: 'Ó',
    U: 'Ú',
}

/**
 * Brackets and accents every string Blend resolves through the catalog.
 *
 * This is the fastest way to find copy that has NOT been migrated: anything
 * still rendering plain, unbracketed English is a hardcoded literal. The
 * accents also widen the text, which surfaces layout that only fits English.
 *
 * `{placeholder}` spans are left intact so Blend's own interpolation pass can
 * still fill them.
 */
export const pseudoTranslate: BlendTranslate = (key) => {
    const source = BLEND_MESSAGES[key as keyof typeof BLEND_MESSAGES]
    if (source === undefined) return undefined

    const accented = source.replace(/[^{}]+|\{[A-Za-z0-9_]+\}/g, (segment) =>
        segment.startsWith('{')
            ? segment
            : segment.replace(/[aeiouAEIOU]/g, (c) => ACCENTS[c] ?? c)
    )

    return `⟦${accented}⟧`
}
