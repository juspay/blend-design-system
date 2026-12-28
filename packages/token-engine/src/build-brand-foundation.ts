/**
 * Build Brand Foundation
 *
 * Takes a BrandConfig (small JSON of overrides) and produces a modified
 * copy of FOUNDATION_THEME with those overrides applied.
 *
 * This is the core trick: every V2 component's getXXXTokens() function
 * already accepts foundationToken as input. By passing a modified foundation,
 * every color/radius/shadow reference inside those functions automatically
 * picks up the brand values — zero component code changes.
 */

import {
    FOUNDATION_THEME,
    type FoundationTokenType,
} from '@juspay/blend-design-system/node'
import type { BrandConfig } from './types'
import { hasOwn, isUnsafeKey } from './safe-keys'

export function buildBrandFoundation(brand: BrandConfig): FoundationTokenType {
    // Use structuredClone (ES2021+) for safer deep-clone; fallback for older runtimes
    const foundation = (
        typeof structuredClone === 'function'
            ? structuredClone(FOUNDATION_THEME)
            : JSON.parse(JSON.stringify(FOUNDATION_THEME))
    ) as FoundationTokenType

    applyColorOverrides(foundation, brand)
    applyRadiusOverrides(foundation, brand)
    applyShadowOverrides(foundation, brand)
    applyFontOverrides(foundation, brand)

    return foundation
}

function applyColorOverrides(
    foundation: FoundationTokenType,
    brand: BrandConfig
): void {
    if (!brand.colors) return

    const colorGroups = Object.entries(brand.colors) as Array<
        [string, Record<string, string> | undefined]
    >

    for (const [groupName, overrides] of colorGroups) {
        if (!overrides) continue

        // Own groups only: an inherited name such as `__proto__` would hand
        // back a shared built-in, and the writes below would modify it.
        const colors = foundation.colors as Record<
            string,
            Record<string, string>
        >
        if (!hasOwn(colors, groupName)) continue
        const targetGroup = colors[groupName]

        for (const [shade, value] of Object.entries(overrides)) {
            if (value !== undefined && !isUnsafeKey(shade)) {
                targetGroup[shade] = value
            }
        }
    }
}

function applyRadiusOverrides(
    foundation: FoundationTokenType,
    brand: BrandConfig
): void {
    if (!brand.radius) return

    const radiusMap = foundation.border.radius as Record<string, string>

    for (const [key, value] of Object.entries(brand.radius)) {
        if (value !== undefined && hasOwn(radiusMap, key)) {
            radiusMap[key] = value
        }
    }
}

function applyShadowOverrides(
    foundation: FoundationTokenType,
    brand: BrandConfig
): void {
    if (!brand.shadows) return

    const shadowMap = foundation.shadows as Record<string, string>

    for (const [key, value] of Object.entries(brand.shadows)) {
        if (value !== undefined && hasOwn(shadowMap, key)) {
            shadowMap[key] = value
        }
    }
}

function applyFontOverrides(
    foundation: FoundationTokenType,
    brand: BrandConfig
): void {
    if (!brand.font) return

    if (brand.font.family) {
        const familyMap = foundation.font.family as Record<string, string>
        const raw = brand.font.family.trim()
        const resolved =
            raw.toLowerCase() === 'system ui' ? 'system-ui, sans-serif' : raw

        for (const key of Object.keys(familyMap)) {
            if (key === 'mono') continue
            familyMap[key] = resolved
        }
    }

    if (brand.font.weight) {
        const weightMap = foundation.font.weight as Record<string, number>
        for (const [key, value] of Object.entries(brand.font.weight)) {
            if (value !== undefined && hasOwn(weightMap, key)) {
                weightMap[key] = value
            }
        }
    }
}
