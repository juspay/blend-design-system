import {
    CardV2,
    CardV2Padding,
    useTheme,
    type CardV2Props,
} from '@juspay/blend-design-system'
import type { CardV2TokensType } from '../../../../packages/blend/lib/components/CardV2/cardV2.tokens.types'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import { useResponsiveTokens } from '../../../../packages/blend/lib/hooks/useResponsiveTokens'

/**
 * The site's card: the `xs` shadow, and no padding of its own. The shadow is on
 * a wrapper, because `CardV2` offers only `sm` and takes no style overrides.
 */
export const SiteCard = (props: CardV2Props) => {
    const { shadows } = useTheme().foundationTokens
    const { borderRadius } = useResponsiveTokens<CardV2TokensType>('CARDV2')
    return (
        <Block minWidth={0} borderRadius={borderRadius} boxShadow={shadows.xs}>
            <CardV2 height="100%" padding={CardV2Padding.NONE} {...props} />
        </Block>
    )
}
