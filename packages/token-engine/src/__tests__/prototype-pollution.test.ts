import { afterEach, describe, expect, it } from 'vitest'
import { resolveBrandTokens, buildBrandFoundation } from '../index'
import { resolveWithInheritance } from '../inheritance'
import { validateBrandConfig } from '../validate'
import type { BrandConfig } from '../types'

const META = '"brandId":"a/b","name":"n","version":"1.0.0"'
// JSON.parse, unlike an object literal, creates `__proto__` as an own key —
// exactly what a config pulled from the API looks like.
const parse = (body: string) => JSON.parse(`{${META},${body}}`) as BrandConfig

const HOSTILE: Array<[string, string]> = [
    ['colors.__proto__', '"colors":{"__proto__":{"polluted":"x"}}'],
    ['colors.constructor', '"colors":{"constructor":{"polluted":"x"}}'],
    [
        'darkModeOverrides.colors.__proto__',
        '"darkModeOverrides":{"colors":{"__proto__":{"polluted":"x"}}}',
    ],
    [
        'darkModeOverrides.colors.constructor',
        '"darkModeOverrides":{"colors":{"constructor":{"polluted":"x"}}}',
    ],
    [
        'componentOverrides.BUTTONV2.colors.constructor',
        '"componentOverrides":{"BUTTONV2":{"colors":{"constructor":{"polluted":"x"}}}}',
    ],
    [
        'componentOverrides.BUTTONV2.tokenOverrides.__proto__',
        '"componentOverrides":{"BUTTONV2":{"tokenOverrides":{"__proto__":{"polluted":"x"}}}}',
    ],
    [
        'componentOverrides.constructor',
        '"componentOverrides":{"constructor":{"colors":{}}}',
    ],
    ['radius.__proto__', '"radius":{"__proto__":{"polluted":"x"}}'],
]

describe('hostile brand config keys', () => {
    afterEach(() => {
        delete (Object.prototype as any).polluted
        delete (Object as any).polluted
    })

    it.each(HOSTILE)('%s cannot reach shared built-ins', (_path, body) => {
        for (const theme of ['light', 'dark'] as const) {
            const tokens = resolveBrandTokens(parse(body), theme)
            expect(({} as any).polluted).toBeUndefined()
            expect((Object as any).polluted).toBeUndefined()
            expect((tokens.BUTTONV2 as any).polluted).toBeUndefined()
        }
    })

    it.each(HOSTILE)('%s resolves like a config without it', (_path, body) => {
        const clean = JSON.parse(`{${META}}`) as BrandConfig
        for (const theme of ['light', 'dark'] as const) {
            expect(resolveBrandTokens(parse(body), theme)).toEqual(
                resolveBrandTokens(clean, theme)
            )
        }
    })

    it.each(HOSTILE)('%s fails validation', (path, body) => {
        const result = validateBrandConfig(parse(body))
        expect(result.valid).toBe(false)
        expect(result.errors.map((error) => error.path)).toContain(path)
    })

    it('is dropped when merging a child config or restoring a lock', () => {
        const parent = parse('"colors":{"primary":{"500":"#111111"}}')
        const child = parse('"colors":{"__proto__":{"polluted":"x"}}')
        const { mergedConfig } = resolveWithInheritance(parent, child, [
            { path: 'colors.__proto__.polluted' },
            { path: 'colors.primary.500' },
        ])
        expect((mergedConfig.colors as any).polluted).toBeUndefined()
        expect(mergedConfig.colors?.primary?.['500']).toBe('#111111')
    })

    it('keeps applying ordinary overrides, including new shades', () => {
        const foundation = buildBrandFoundation(
            parse(
                '"colors":{"primary":{"500":"#123456","custom":"#abcdef"}},"radius":{"8":"9px"}'
            )
        ) as any
        expect(foundation.colors.primary['500']).toBe('#123456')
        expect(foundation.colors.primary.custom).toBe('#abcdef')
        expect(foundation.border.radius['8']).toBe('9px')
    })
})
