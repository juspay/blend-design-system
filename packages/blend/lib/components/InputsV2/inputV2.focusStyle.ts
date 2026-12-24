import type { CSSObject } from 'styled-components'
import type { FoundationTokenType } from '../../tokens/theme.token'
import { withAlpha } from '../../global-utils/withAlpha'

export type InputFocusStyleV2Tokens = {
    boxShadow: CSSObject['boxShadow']
    backgroundColor: CSSObject['backgroundColor']
}

/** The ring and tint the V2 inputs show on focus, in the brand's color. */
export const getInputFocusStyle = (
    foundationTokens: FoundationTokenType
): InputFocusStyleV2Tokens => ({
    boxShadow: `0 0 0 3px ${foundationTokens.colors.primary[50]}`,
    backgroundColor: withAlpha(
        String(foundationTokens.colors.primary[50]),
        0.15
    ),
})
