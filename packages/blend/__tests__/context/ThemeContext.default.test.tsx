import { describe, it, expect } from 'vitest'
import { useContext } from 'react'
import { renderHook } from '../test-utils'
import ThemeContext from '../../lib/context/ThemeContext'
import ThemeProvider from '../../lib/context/ThemeProvider'
import initTokens, {
    EMPTY_COMPONENT_TOKENS,
} from '../../lib/context/initComponentTokens'
import { useComponentToken } from '../../lib/context/useComponentToken'
import type { ComponentTokenType } from '../../lib/context/ThemeContext'
import { Theme } from '../../lib/context/theme.enum'
import { FOUNDATION_THEME } from '../../lib/tokens'

// Issue #1887: the slot map used to be written out twice, once inline in the
// `createContext` default and once in `initTokens`. These tests pin it to one
// source so a second copy cannot reappear and drift.

const readContext = () =>
    renderHook(() => useContext(ThemeContext)).result.current

describe('ThemeContext default (no provider)', () => {
    it('is the exact object initTokens resolves for light defaults', () => {
        const fromInit = initTokens(
            EMPTY_COMPONENT_TOKENS,
            FOUNDATION_THEME,
            Theme.LIGHT
        )

        expect(readContext().componentTokens).toBe(fromInit)
    })

    it('matches what a bare ThemeProvider provides', () => {
        const withProvider = renderHook(() => useContext(ThemeContext), {
            wrapper: ({ children }) => (
                <ThemeProvider>{children}</ThemeProvider>
            ),
        }).result.current

        expect(withProvider.componentTokens).toBe(readContext().componentTokens)
        expect(withProvider.theme).toBe(readContext().theme)
    })

    it('reports the light theme', () => {
        expect(readContext().theme).toBe(Theme.LIGHT)
    })
})

describe('useComponentToken slot coverage', () => {
    const slots = Object.keys(
        initTokens(EMPTY_COMPONENT_TOKENS, FOUNDATION_THEME, Theme.LIGHT)
    ) as Array<keyof ComponentTokenType>

    it('resolves a non-empty slot set', () => {
        expect(slots.length).toBeGreaterThan(0)
    })

    it.each(slots)('has a switch case for %s', (slot) => {
        const { result } = renderHook(() => useComponentToken(slot))

        expect(result.current).toBe(readContext().componentTokens[slot])
    })
})
