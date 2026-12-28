import React from 'react'
import Block from '../../Primitives/Block/Block'
import type { BlockProps } from '../../Primitives/Block/Block'
import InputFooterV2 from '../../InputsV2/utils/InputFooter/InputFooterV2'
import type { TextInputV2TokensType } from '../../InputsV2/TextInputV2/TextInputV2.tokens.types'
import { useResponsiveTokens } from '../../../hooks/useResponsiveTokens'

type ApplyErrorProps = Pick<BlockProps, 'paddingX' | 'paddingY'> & {
    message?: string
}

/**
 * Says why Apply is disabled. The button's tooltip cannot: a disabled button
 * takes no focus, and touch has no hover. Styled like the date fields' own
 * errors, which cover everything tied to a single field.
 */
const ApplyError: React.FC<ApplyErrorProps> = ({
    message,
    paddingX,
    paddingY,
}) => {
    const { bottomContainer } =
        useResponsiveTokens<TextInputV2TokensType>('TEXT_INPUTV2')

    if (!message) return null

    return (
        <Block
            data-element="apply-error"
            paddingX={paddingX}
            paddingY={paddingY}
        >
            <InputFooterV2
                error
                errorMessage={message}
                tokens={bottomContainer}
            />
        </Block>
    )
}

export default ApplyError
