import { describe, it, expect } from 'vitest'
import {
    V2_COMPONENT_KEYS,
    resolveComponentTokens,
} from '../../../token-engine/src/resolve-all-tokens'
import initTokens from '../../lib/context/initComponentTokens'
import type {
    ComponentTokenOverrides,
    ComponentTokenType,
} from '../../lib/context/ThemeContext'
import { Theme } from '../../lib/context/theme.enum'
import { v1TokenReplacementMap } from '../../lib/hooks/useResponsiveTokens'
import { FOUNDATION_THEME } from '../../lib/tokens'

// Issue #1882: the token engine's V2_RESOLVERS (what Token Studio and the CLI
// resolve brand tokens with) is a hand-kept copy of the slot map. It drifted:
// slots went missing, and TOPBARV2 / SIDEBARV2 / MOBILE_NAVIGATION_V2 pointed
// at V1 factories, so dark brands got light tokens. Generated tokens are
// deep-merged over ThemeProvider's defaults, so the resolver must produce
// exactly what ThemeProvider resolves for each slot.

type Slot = keyof ComponentTokenType

/**
 * Current (non-deprecated) slots that Token Studio does not resolve yet.
 * Each needs its factory exported from `lib/node.ts` (where marked) and a
 * V2_RESOLVERS entry; drop it from this list when that lands.
 */
const NOT_YET_RESOLVED: Record<string, string> = {
    BADGE: 'follow-up to #1882',
    SKELETON: 'follow-up to #1882',
    AVATAR_GROUP: 'follow-up to #1882',
    CODE_BLOCK: 'follow-up to #1882; factory not in node.ts',
    DIRECTORY: 'follow-up to #1882; factory not in node.ts',
    TABLE: 'follow-up to #1882; factory not in node.ts',
    DROPDOWN_INPUT: 'follow-up to #1882; factory not in node.ts',
    UNIT_INPUT: 'follow-up to #1882; factory not in node.ts',
}

const EMPTY: ComponentTokenOverrides = {}
const allSlots = Object.keys(
    initTokens(EMPTY, FOUNDATION_THEME, Theme.LIGHT)
) as Slot[]
const deprecated = new Set(Object.keys(v1TokenReplacementMap))
const resolverKeys = new Set(V2_COMPONENT_KEYS)

describe('token-engine V2_RESOLVERS drift', () => {
    it('lists every current slot that is not explicitly exempted', () => {
        const expected = allSlots
            .filter((slot) => !deprecated.has(slot))
            .filter((slot) => !(slot in NOT_YET_RESOLVED))
            .sort()

        expect([...V2_COMPONENT_KEYS].sort()).toEqual(expected)
    })

    it('keeps the exemption list current', () => {
        for (const slot of Object.keys(NOT_YET_RESOLVED)) {
            expect(allSlots, `${slot} is not a slot`).toContain(slot)
            expect(
                resolverKeys.has(slot),
                `${slot} is resolved now; remove it from NOT_YET_RESOLVED`
            ).toBe(false)
        }
    })

    describe.each([Theme.LIGHT, Theme.DARK])('%s theme', (theme) => {
        const providerTokens = initTokens(EMPTY, FOUNDATION_THEME, theme)

        it.each([...V2_COMPONENT_KEYS])(
            '%s resolves to what ThemeProvider uses',
            (slot) => {
                expect(
                    resolveComponentTokens(slot, FOUNDATION_THEME, theme)
                ).toEqual(providerTokens[slot as Slot])
            }
        )
    })
})
