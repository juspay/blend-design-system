import type { FoundationTokenType } from '../../tokens/theme.token'
import { Theme } from '../../context/theme.enum'
import { getDrawerV2LightTokens } from './drawerV2.light.tokens'
import { getDrawerV2DarkTokens } from './drawerV2.dark.tokens'
import type { ResponsiveDrawerV2Tokens } from './drawerV2.tokens.types'

export type {
    DrawerV2Direction,
    DrawerV2TokensType,
    ResponsiveDrawerV2Tokens,
} from './drawerV2.tokens.types'

export const getDrawerV2Tokens = (
    foundationToken: FoundationTokenType,
    theme: Theme | string = Theme.LIGHT
): ResponsiveDrawerV2Tokens => {
    if (theme === Theme.DARK || theme === 'dark') {
        return getDrawerV2DarkTokens(foundationToken)
    }
    return getDrawerV2LightTokens(foundationToken)
}
