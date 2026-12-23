import { createContext, useContext } from 'react'
import { Theme } from './theme.enum'
import { FOUNDATION_THEME, type ThemeType } from '../tokens'
import { BREAKPOINTS } from '../breakpoints/breakPoints'
import initTokens, { EMPTY_COMPONENT_TOKENS } from './initComponentTokens'
import type { ComponentTokenType } from './componentTokens.types'

export type {
    ComponentTokenType,
    ComponentTokenOverrides,
    DeepPartial,
} from './componentTokens.types'

type ThemeContextType = {
    foundationTokens: ThemeType
    componentTokens: Required<ComponentTokenType>
    breakpoints: typeof BREAKPOINTS
    theme: Theme | string
}

// The default is resolved by the same `initTokens` a bare `<ThemeProvider>`
// calls, with the same arguments, so there is one slot map to maintain and
// the memo hands both the same object.
const ThemeContext = createContext<ThemeContextType>({
    foundationTokens: FOUNDATION_THEME,
    componentTokens: initTokens(
        EMPTY_COMPONENT_TOKENS,
        FOUNDATION_THEME,
        Theme.LIGHT
    ),
    breakpoints: BREAKPOINTS,
    theme: Theme.LIGHT,
})

// No provider guard is needed: the context is created with a fully-resolved module-scope default and the value is never null.
export const useTheme = () => {
    const context = useContext(ThemeContext)
    return context
}

export default ThemeContext
