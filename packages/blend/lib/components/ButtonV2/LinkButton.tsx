import { forwardRef, type KeyboardEvent, type MouseEvent } from 'react'
import PrimitiveLink from '../Primitives/PrimitiveLink'
import {
    ButtonV2Size,
    ButtonV2State,
    ButtonV2SubType,
    ButtonV2Type,
    type LinkButtonProps,
} from './buttonV2.types'
import type { ButtonV2TokensType } from './buttonV2.tokens'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import Skeleton from '../Skeleton/Skeleton'
import { renderButtonContent } from './ButtonV2'
import {
    getButtonV2BorderRadius,
    getButtonHeight,
    getButtonStatus,
    getSkeletonBorderRadius,
    getSkeletonWidth,
    getButtonStyles,
    getButtonPadding,
} from './utils'
import {
    createButtonKeyboardHandler,
    getButtonAriaAttributes,
} from '../../utils/accessibility'
import { useMessages } from '../../i18n/useMessages'
import { BUTTON_MESSAGES } from '../../i18n/catalog/button.messages'

const LinkButton = forwardRef<HTMLAnchorElement, LinkButtonProps>(
    (
        {
            skeleton = {},
            buttonType = ButtonV2Type.PRIMARY,
            size = ButtonV2Size.SMALL,
            subType = ButtonV2SubType.DEFAULT,
            text,
            leftSlot,
            rightSlot,
            loading,
            width,
            minWidth,
            maxWidth,
            state = ButtonV2State.DEFAULT,
            href,
            target,
            rel,
            disabled,
            onClick,
            onKeyDown: consumerOnKeyDown,
            ...restHtmlProps
        },
        ref
    ) => {
        const { m } = useMessages(BUTTON_MESSAGES)
        const { showSkeleton = false, skeletonVariant = 'pulse' } = skeleton

        const buttonTokens = useResponsiveTokens<ButtonV2TokensType>('BUTTONV2')
        const isSkeleton = showSkeleton ?? false
        const isLoading = (loading ?? false) && !isSkeleton
        const isDisabled = isSkeleton ? true : (disabled ?? false)
        const paddingTokens = getButtonPadding(
            size,
            buttonType,
            subType,
            buttonTokens
        )
        const buttonStatus = getButtonStatus(isLoading, isDisabled)

        const borderRadius = getButtonV2BorderRadius(
            size,
            buttonType,
            subType,
            undefined,
            buttonTokens
        )
        const buttonHeight = getButtonHeight(subType)

        const ariaLabel = restHtmlProps['aria-label']
        const ariaAttrs = getButtonAriaAttributes({
            disabled: isDisabled,
            loading: isLoading,
            skeleton: isSkeleton,
            ariaLabel,
        })

        const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
            if (isSkeleton || isDisabled || isLoading) {
                event.preventDefault()
                return
            }
            onClick?.(event)
        }

        const keyboardHandler = createButtonKeyboardHandler<HTMLAnchorElement>(
            (event) => {
                if (!isDisabled && !isLoading) {
                    event.currentTarget.click()
                }
            },
            isDisabled
        )

        const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
            consumerOnKeyDown?.(event)
            if (event.defaultPrevented) return
            keyboardHandler.onKeyDown(event)
        }

        const buttonStyles = getButtonStyles(
            isSkeleton,
            isDisabled,
            buttonType,
            subType,
            buttonTokens,
            undefined
        )

        const linkProps = {
            ref,
            href: isDisabled ? undefined : href,
            target,
            rel,
            onClick: handleClick,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: width ?? 'fit-content',
            minWidth,
            maxWidth,
            gap: buttonTokens.gap,
            ...(buttonHeight !== undefined && { height: buttonHeight }),
            background: buttonStyles.background,
            color: buttonStyles.color,
            borderRadius,
            border: buttonStyles.border,
            transition: 'transform 0.15s ease-in-out',
            paddingTop: paddingTokens.top,
            paddingLeft: paddingTokens.left,
            paddingRight: paddingTokens.right,
            paddingBottom: paddingTokens.bottom,
            ...ariaAttrs,
            _active: buttonStyles._active,
            _hover: buttonStyles._hover,
            // The token ring replaces the browser's outline. `PrimitiveLink`
            // keeps that outline, since breadcrumb links rely on it.
            _focusVisible: buttonStyles._focusVisible && {
                outline: 'none',
                ...buttonStyles._focusVisible,
            },
            _disabled: buttonStyles._disabled,
            'data-button': text,
            'data-status': buttonStatus,
            ...restHtmlProps,
            onKeyDown: handleKeyDown,
        }

        const linkElement = (
            <PrimitiveLink {...linkProps}>
                {renderButtonContent({
                    loadingLabel: m('button.a11y.loading'),
                    isLoading,
                    isSkeleton,
                    disabled: isDisabled,
                    state,
                    buttonType,
                    subType,
                    size,
                    text,
                    leftSlot,
                    rightSlot,
                    tokens: buttonTokens,
                })}
            </PrimitiveLink>
        )

        if (isSkeleton) {
            const skeletonRadius = getSkeletonBorderRadius(
                size,
                buttonType,
                subType,
                undefined,
                buttonTokens
            )
            const skeletonWidth = getSkeletonWidth(width)

            return (
                <Skeleton
                    variant={skeletonVariant}
                    loading
                    padding="0"
                    borderRadius={skeletonRadius}
                    width={skeletonWidth}
                    display="inline-flex"
                    alignItems="stretch"
                    justifyContent="center"
                    pointerEvents="none"
                >
                    {linkElement}
                </Skeleton>
            )
        }

        return linkElement
    }
)

LinkButton.displayName = 'LinkButton'

export default LinkButton
