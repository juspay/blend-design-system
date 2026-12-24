import {
    useEffect,
    forwardRef,
    cloneElement,
    isValidElement,
    useMemo,
} from 'react'
import { useRef, useState } from 'react'
import Block from '../../Primitives/Block/Block'
import PrimitiveInput from '../../Primitives/PrimitiveInput/PrimitiveInput'
import { X } from 'lucide-react'

import type { SearchInputProps } from './types'
import type { SearchInputTokensType } from './searchInput.tokens'
import { useResponsiveTokens } from '../../../hooks/useResponsiveTokens'
import { FOUNDATION_THEME } from '../../../tokens'
import { useMessages } from '../../../i18n/useMessages'
import { INPUT_MESSAGES } from '../../../i18n/catalog/input.messages'

const toPixels = (value: string | number | undefined): number => {
    if (typeof value === 'number') {
        return value
    }

    if (typeof value === 'string') {
        // Remove 'px' and convert to number
        const numericValue = parseFloat(value.replace('px', ''))
        return isNaN(numericValue) ? 0 : numericValue
    }

    return 0
}

const applyIconStyles = (
    icon: React.ReactNode,
    tokens: SearchInputTokensType,
    disabled: boolean,
    error: boolean
): React.ReactNode => {
    if (!isValidElement(icon)) {
        return icon
    }

    const getIconColor = () => {
        if (disabled) return tokens.icon.color.disabled
        if (error) return tokens.icon.color.error
        return tokens.icon.color.default
    }

    return cloneElement(
        icon as React.ReactElement<{ style?: React.CSSProperties }>,
        {
            style: {
                ...((icon.props as { style?: React.CSSProperties }).style ||
                    {}),
                color: getIconColor(),
                width: tokens.icon.width,
                height: tokens.icon.width,
            },
        }
    )
}

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
    (
        {
            leftSlot,
            rightSlot,
            error = false,
            placeholder: placeholderProp,
            value,
            onChange,
            name,
            allowClear = true,
            onClear,
            clearIcon,
            ...rest
        },
        ref
    ) => {
        const { pick } = useMessages(INPUT_MESSAGES)
        const placeholder = pick(placeholderProp, 'input.placeholder.enter')
        // `data-searchinput` keeps the English default for stable selectors.
        const dataPlaceholder =
            placeholderProp === undefined ? 'Enter' : placeholderProp
        const searchInputTokens =
            useResponsiveTokens<SearchInputTokensType>('SEARCH_INPUT')

        const leftSlotRef = useRef<HTMLDivElement>(null)
        const rightSlotRef = useRef<HTMLDivElement>(null)

        const [leftSlotWidth, setLeftSlotWidth] = useState(0)
        const [rightSlotWidth, setRightSlotWidth] = useState(0)
        const [isFocused, setIsFocused] = useState(false)

        const isRequired = rest.required ?? false

        const showClearButton = allowClear && value && value.length > 0

        const handleClear = () => {
            if (onClear) {
                onClear()
            } else if (onChange) {
                const syntheticEvent = {
                    target: { value: '' },
                    currentTarget: { value: '' },
                    preventDefault: () => {},
                    stopPropagation: () => {},
                } as React.ChangeEvent<HTMLInputElement>
                onChange(syntheticEvent)
            }
        }

        const effectiveRightSlot = useMemo(
            () =>
                rightSlot
                    ? rightSlot
                    : showClearButton
                      ? clearIcon || (
                            <X size={16} style={{ cursor: 'pointer' }} />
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

        const paddingX = toPixels(searchInputTokens.inputContainer.padding.x)
        const paddingY = toPixels(searchInputTokens.inputContainer.padding.y)
        const GAP = toPixels(searchInputTokens.gap)

        const paddingInlineStart = leftSlot
            ? paddingX + leftSlotWidth + GAP
            : paddingX
        const paddingInlineEnd = effectiveRightSlot
            ? paddingX + rightSlotWidth + GAP
            : paddingX

        const styledLeftSlot = leftSlot
            ? applyIconStyles(
                  leftSlot,
                  searchInputTokens,
                  rest.disabled || false,
                  error
              )
            : null

        const styledRightSlot = effectiveRightSlot
            ? applyIconStyles(
                  effectiveRightSlot,
                  searchInputTokens,
                  rest.disabled || false,
                  error
              )
            : null

        return (
            <Block
                data-searchinput={dataPlaceholder ?? ''}
                data-status={rest.disabled ? 'disabled' : 'enabled'}
                position="relative"
                width={'100%'}
            >
                {styledLeftSlot && (
                    <Block
                        data-element="left-slot"
                        ref={leftSlotRef}
                        position="absolute"
                        top={paddingY}
                        left={paddingX}
                        bottom={paddingY}
                        contentCentered
                        style={{
                            transition:
                                'transform 200ms ease-in-out, opacity 200ms ease-in-out',
                            transform: isFocused ? 'scale(1.05)' : 'scale(1)',
                            opacity: isFocused ? 1 : 0.7,
                        }}
                    >
                        {styledLeftSlot}
                    </Block>
                )}

                {styledRightSlot && (
                    <Block
                        data-element="right-slot"
                        ref={rightSlotRef}
                        position="absolute"
                        top={paddingY}
                        right={paddingX}
                        bottom={paddingY}
                        contentCentered
                        onClick={
                            showClearButton && !rightSlot
                                ? handleClear
                                : undefined
                        }
                        style={{
                            transition:
                                'transform 200ms ease-in-out, opacity 200ms ease-in-out',
                            transform: isFocused ? 'scale(1.05)' : 'scale(1)',
                            opacity: isFocused ? 1 : 0.7,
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
                    placeholderColor={FOUNDATION_THEME.colors.gray[400]}
                    ref={ref}
                    name={name}
                    required={isRequired}
                    aria-required={isRequired ? 'true' : undefined}
                    aria-invalid={error ? 'true' : 'false'}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    width="100%"
                    paddingInlineStart={paddingInlineStart}
                    paddingInlineEnd={paddingInlineEnd}
                    paddingY={paddingY}
                    outline={searchInputTokens.inputContainer.outline}
                    borderRadius={searchInputTokens.inputContainer.borderRadius}
                    borderBottom={
                        rest.disabled
                            ? searchInputTokens.inputContainer.borderBottom
                                  .disabled
                            : error
                              ? searchInputTokens.inputContainer.borderBottom
                                    .error
                              : searchInputTokens.inputContainer.borderBottom
                                    .default
                    }
                    color={
                        rest.disabled
                            ? searchInputTokens.inputContainer.color.disabled
                            : error
                              ? searchInputTokens.inputContainer.color.error
                              : searchInputTokens.inputContainer.color.default
                    }
                    fontSize={searchInputTokens.inputContainer.fontSize}
                    fontWeight={searchInputTokens.inputContainer.fontWeight}
                    transition="border-bottom 200ms ease-in-out, color 200ms ease-in-out"
                    placeholderStyles={{
                        transition: 'opacity 150ms ease-out',
                        opacity: isFocused ? 0 : 1,
                    }}
                    _hover={{
                        borderBottom: rest.disabled
                            ? searchInputTokens.inputContainer.borderBottom
                                  .disabled
                            : searchInputTokens.inputContainer.borderBottom
                                  .hover,
                        color: rest.disabled
                            ? searchInputTokens.inputContainer.color.disabled
                            : searchInputTokens.inputContainer.color.hover,
                    }}
                    _focus={{
                        borderBottom: rest.disabled
                            ? searchInputTokens.inputContainer.borderBottom
                                  .disabled
                            : error
                              ? searchInputTokens.inputContainer.borderBottom
                                    .error
                              : searchInputTokens.inputContainer.borderBottom
                                    .focus,
                        color: rest.disabled
                            ? searchInputTokens.inputContainer.color.disabled
                            : error
                              ? searchInputTokens.inputContainer.color.error
                              : searchInputTokens.inputContainer.color.focus,
                    }}
                    onFocus={(e) => {
                        setIsFocused(true)
                        rest.onFocus?.(e)
                    }}
                    onBlur={(e) => {
                        setIsFocused(false)
                        rest.onBlur?.(e)
                    }}
                    {...rest}
                />
            </Block>
        )
    }
)

export default SearchInput
