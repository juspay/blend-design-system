import { useEffect, forwardRef, useId, useMemo } from 'react'
import { useRef, useState } from 'react'
import Block from '../../Primitives/Block/Block'
import Text from '../../Text/Text'
import PrimitiveInput from '../../Primitives/PrimitiveInput/PrimitiveInput'
import { XIcon } from '@phosphor-icons/react'
import type { SearchInputV2Props } from './SearchInputV2.types'
import type { SearchInputV2TokensType } from './SearchInputV2.tokens'
import { useResponsiveTokens } from '../../../hooks/useResponsiveTokens'
import { filterBlockedProps } from '../../../utils/prop-helpers'
import {
    applyIconStyles,
    createSearchInputV2ClearHandler,
    getSearchInputV2InputStateKey,
    getSearchInputV2PaddingInline,
    getSearchInputV2PrimitiveInputChrome,
    getSearchInputV2SlotWrapperStyle,
    shouldShowSearchInputV2Clear,
    toPixels,
} from './utils'
import { InputSizeV2 } from '../inputV2.types'
import { generateAccessibilityIds } from '../utils/utils'
import { useAssociatedLabel } from '../utils/useAssociatedLabel'
import { composeRefs } from '../../../global-utils/GlobalUtils'
import { useMessages } from '../../../i18n/useMessages'
import { INPUT_MESSAGES } from '../../../i18n/catalog/input.messages'

const SearchInputV2 = forwardRef<HTMLInputElement, SearchInputV2Props>(
    (
        {
            leftSlot,
            rightSlot,
            error = false,
            errorMessage,
            hintText,
            placeholder: placeholderProp,
            value,
            onChange,
            name,
            allowClear = true,
            onClear,
            clearIcon,
            disabled = false,
            onFocus,
            onBlur,
            ...rest
        },
        ref
    ) => {
        const { m, pick } = useMessages(INPUT_MESSAGES)
        const placeholder = pick(placeholderProp, 'input.placeholder.enter')
        // `data-searchinput` keeps the English default for stable selectors.
        const dataPlaceholder =
            placeholderProp === undefined ? 'Enter' : placeholderProp
        const filteredRest = filterBlockedProps(rest)
        const searchInputTokens =
            useResponsiveTokens<SearchInputV2TokensType>('SEARCH_INPUT_V2')

        const wrapperRef = useRef<HTMLDivElement>(null)
        const inputRef = useRef<HTMLInputElement>(null)
        const composedRef = useMemo(() => composeRefs(ref, inputRef), [ref])

        const generatedId = useId()
        const { errorId, hintId } = generateAccessibilityIds(
            rest.id ?? generatedId
        )
        const showErrorMessage = Boolean(error && errorMessage)
        const showHintText = Boolean(hintText) && !showErrorMessage
        const consumerDescribedBy = rest['aria-describedby']
        const ariaDescribedBy =
            [
                consumerDescribedBy,
                showErrorMessage && errorId,
                showHintText && hintId,
            ]
                .filter(Boolean)
                .join(' ') || undefined

        // The default name must not override one the consumer supplies,
        // including a visible <label> associated via htmlFor or wrapping.
        const { hasNativeLabel, wrappingLabelText } = useAssociatedLabel(
            inputRef,
            wrapperRef
        )
        const hasConsumerName =
            rest['aria-label'] !== undefined ||
            rest['aria-labelledby'] !== undefined ||
            rest.title !== undefined ||
            hasNativeLabel
        const defaultAriaLabel = hasConsumerName
            ? undefined
            : (wrappingLabelText ?? m('input.a11y.search'))

        const leftSlotRef = useRef<HTMLDivElement>(null)
        const rightSlotRef = useRef<HTMLDivElement>(null)

        const [leftSlotWidth, setLeftSlotWidth] = useState(0)
        const [rightSlotWidth, setRightSlotWidth] = useState(0)
        const [isFocused, setIsFocused] = useState(false)

        const inputState = useMemo(
            () => getSearchInputV2InputStateKey(error, isFocused, disabled),
            [error, isFocused, disabled]
        )

        const showClearButton = useMemo(
            () => shouldShowSearchInputV2Clear(allowClear, value, disabled),
            [allowClear, value, disabled]
        )

        const handleClear = useMemo(
            () =>
                createSearchInputV2ClearHandler({
                    disabled,
                    onClear,
                    onChange,
                }),
            [disabled, onClear, onChange]
        )

        const effectiveRightSlot = useMemo(
            () =>
                rightSlot
                    ? rightSlot
                    : showClearButton
                      ? clearIcon || (
                            <XIcon size={16} style={{ cursor: 'pointer' }} />
                        )
                      : undefined,
            [rightSlot, showClearButton, clearIcon]
        )

        // Slots passed inline are new elements on every render, so this effect
        // runs on each keystroke. Only set state when a width really changed:
        // repeated same-value updates can hit React's nested update limit.
        useEffect(() => {
            const nextLeftSlotWidth = leftSlotRef.current?.offsetWidth ?? 0
            if (nextLeftSlotWidth !== leftSlotWidth) {
                setLeftSlotWidth(nextLeftSlotWidth)
            }
            const nextRightSlotWidth = rightSlotRef.current?.offsetWidth ?? 0
            if (nextRightSlotWidth !== rightSlotWidth) {
                setRightSlotWidth(nextRightSlotWidth)
            }
        }, [leftSlot, effectiveRightSlot, leftSlotWidth, rightSlotWidth])

        const paddingInlineStartBase = toPixels(
            searchInputTokens.inputContainer.paddingLeft[InputSizeV2.SM]
        )
        const paddingInlineEndBase = toPixels(
            searchInputTokens.inputContainer.paddingRight[InputSizeV2.SM]
        )
        const paddingY = toPixels(
            searchInputTokens.inputContainer.paddingTop[InputSizeV2.SM]
        )
        const GAP = toPixels(searchInputTokens.gap)
        const { paddingInlineStart, paddingInlineEnd } = useMemo(() => {
            const { paddingInlineStart } = getSearchInputV2PaddingInline({
                paddingX: paddingInlineStartBase,
                gap: GAP,
                hasLeftSlot: Boolean(leftSlot),
                leftSlotWidth,
                hasRightSlot: false,
                rightSlotWidth: 0,
            })
            const { paddingInlineEnd } = getSearchInputV2PaddingInline({
                paddingX: paddingInlineEndBase,
                gap: GAP,
                hasLeftSlot: false,
                leftSlotWidth: 0,
                hasRightSlot: Boolean(effectiveRightSlot),
                rightSlotWidth,
            })
            return { paddingInlineStart, paddingInlineEnd }
        }, [
            paddingInlineStartBase,
            paddingInlineEndBase,
            GAP,
            leftSlot,
            leftSlotWidth,
            effectiveRightSlot,
            rightSlotWidth,
        ])

        const slotWrapperStyle = useMemo(
            () =>
                getSearchInputV2SlotWrapperStyle(
                    searchInputTokens.inputContainer.slot,
                    inputState
                ),
            [searchInputTokens.inputContainer.slot, inputState]
        )

        const primitiveChrome = useMemo(
            () =>
                getSearchInputV2PrimitiveInputChrome(
                    searchInputTokens.inputContainer,
                    disabled,
                    error
                ),
            [searchInputTokens.inputContainer, disabled, error]
        )

        const styledLeftSlot = leftSlot
            ? applyIconStyles(leftSlot, searchInputTokens, inputState)
            : null

        const styledRightSlot = effectiveRightSlot
            ? applyIconStyles(effectiveRightSlot, searchInputTokens, inputState)
            : null

        // The footer sits beside the field, not inside it: the slots are
        // absolutely positioned against the field's top and bottom. The
        // wrapper is always rendered so the message stays under the field in
        // row and grid parents, and so the input is not remounted when a
        // message toggles.
        return (
            <Block ref={wrapperRef} width="100%">
                <Block
                    data-searchinput={dataPlaceholder ?? ''}
                    data-status={disabled ? 'disabled' : 'enabled'}
                    position="relative"
                    width={'100%'}
                >
                    {styledLeftSlot && (
                        <Block
                            data-element="left-slot"
                            ref={leftSlotRef}
                            position="absolute"
                            top={searchInputTokens.inputContainer.slot.left.top}
                            left={
                                searchInputTokens.inputContainer.slot.left.left
                            }
                            bottom={
                                searchInputTokens.inputContainer.slot.left
                                    .bottom
                            }
                            contentCentered
                            style={slotWrapperStyle}
                        >
                            {styledLeftSlot}
                        </Block>
                    )}

                    {styledRightSlot && (
                        <Block
                            data-element="right-slot"
                            ref={rightSlotRef}
                            position="absolute"
                            role={
                                showClearButton && !rightSlot
                                    ? 'button'
                                    : undefined
                            }
                            tabIndex={
                                showClearButton && !rightSlot ? 0 : undefined
                            }
                            aria-label={
                                showClearButton && !rightSlot
                                    ? m('input.a11y.clear-search')
                                    : undefined
                            }
                            top={
                                searchInputTokens.inputContainer.slot.right.top
                            }
                            right={
                                searchInputTokens.inputContainer.slot.right
                                    .right
                            }
                            bottom={
                                searchInputTokens.inputContainer.slot.right
                                    .bottom
                            }
                            contentCentered
                            onClick={
                                showClearButton && !rightSlot
                                    ? handleClear
                                    : undefined
                            }
                            onKeyDown={(event) => {
                                if (
                                    !showClearButton ||
                                    rightSlot ||
                                    (event.key !== 'Enter' && event.key !== ' ')
                                ) {
                                    return
                                }
                                event.preventDefault()
                                handleClear()
                            }}
                            style={{
                                ...slotWrapperStyle,
                                cursor:
                                    showClearButton && !rightSlot
                                        ? 'pointer'
                                        : undefined,
                            }}
                        >
                            {styledRightSlot}
                        </Block>
                    )}

                    <PrimitiveInput
                        type={'text'}
                        role="searchbox"
                        placeholderColor={
                            searchInputTokens.inputContainer.placeholderColor[
                                inputState
                            ]
                        }
                        ref={composedRef}
                        name={name}
                        aria-label={defaultAriaLabel}
                        aria-invalid={error ? 'true' : 'false'}
                        value={value}
                        onChange={onChange}
                        placeholder={placeholder}
                        width="100%"
                        paddingInlineStart={paddingInlineStart}
                        paddingInlineEnd={paddingInlineEnd}
                        paddingY={paddingY}
                        outline={searchInputTokens.inputContainer.outline}
                        borderRadius={
                            searchInputTokens.inputContainer.borderRadius
                        }
                        borderBottom={primitiveChrome.borderBottom}
                        color={primitiveChrome.color}
                        fontSize={searchInputTokens.inputContainer.fontSize}
                        fontWeight={searchInputTokens.inputContainer.fontWeight}
                        transition="border-bottom 200ms ease-in-out, color 200ms ease-in-out"
                        _hover={{
                            borderBottom: primitiveChrome.hover.borderBottom,
                            color: primitiveChrome.hover.color,
                        }}
                        _focus={{
                            borderBottom: primitiveChrome.focus.borderBottom,
                            color: primitiveChrome.focus.color,
                        }}
                        disabled={disabled}
                        _disabled={{
                            borderBottom:
                                searchInputTokens.inputContainer.borderBottom
                                    .disabled,
                            color: searchInputTokens.inputContainer.color
                                .disabled,
                            cursor: 'not-allowed',
                        }}
                        onFocus={(e) => {
                            setIsFocused(true)
                            onFocus?.(e)
                        }}
                        onBlur={(e) => {
                            setIsFocused(false)
                            onBlur?.(e)
                        }}
                        {...filteredRest}
                        aria-describedby={ariaDescribedBy}
                    />
                </Block>
                {(showErrorMessage || showHintText) && (
                    <Block
                        data-element="search-input-footer"
                        marginTop={searchInputTokens.gap}
                    >
                        {showErrorMessage && (
                            <Text
                                id={errorId}
                                role="alert"
                                data-element="form-error"
                                fontSize={
                                    searchInputTokens.errorMessage.fontSize
                                }
                                fontWeight={
                                    searchInputTokens.errorMessage.fontWeight
                                }
                                color={searchInputTokens.errorMessage.color}
                            >
                                {errorMessage}
                            </Text>
                        )}
                        {showHintText && (
                            <Text
                                id={hintId}
                                data-element="hint-text"
                                fontSize={searchInputTokens.hintText.fontSize}
                                fontWeight={
                                    searchInputTokens.hintText.fontWeight
                                }
                                color={searchInputTokens.hintText.color.default}
                            >
                                {hintText}
                            </Text>
                        )}
                    </Block>
                )}
            </Block>
        )
    }
)

SearchInputV2.displayName = 'SearchInputV2'
export default SearchInputV2
