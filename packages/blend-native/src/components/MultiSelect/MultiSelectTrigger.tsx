import React, {
    forwardRef,
    memo,
    useCallback,
    type ForwardRefExoticComponent,
    type MemoExoticComponent,
} from 'react'
import { ChevronDown, X } from 'lucide-react-native'
import type { View as RNView, GestureResponderEvent } from 'react-native'
import {
    SelectV2Variant,
    SelectV2Size,
    MultiSelectV2SelectionTagType,
    type MultiSelectV2TokensType,
} from '@juspay/blend-design-system/node'
import { Pressable } from '../../primitives/Pressable'
import { Text } from '../../primitives/Text'
import { Block } from '../../primitives/Block'
import { parseDimension } from '../../adapters/cssStringAdapter'
import { HelpIcon } from '../shared/field/HelpIcon'
import { webDataSet } from '../../primitives/dataSet'
import { getFieldState, type FieldError } from '../shared/field/fieldState'
import type { DropdownTriggerState } from '../shared/dropdown/dropdown.types'
import type { SelectV2ErrorState } from '@juspay/blend-design-system/node'

export type MultiSelectTriggerProps = {
    label?: string
    subLabel?: string
    helpIconText?: string
    hintText?: string
    required?: boolean
    placeholder: string
    selectionTagText: string | null
    selectedCount: number
    selectionTagType: MultiSelectV2SelectionTagType
    size: SelectV2Size
    variant: SelectV2Variant
    disabled: boolean
    state: DropdownTriggerState
    error?: SelectV2ErrorState
    tokens: MultiSelectV2TokensType
    showClearButton: boolean
    testID?: string
    accessibilityLabel?: string
    onPress?: () => void
    onClear?: () => void
}

function MultiSelectTriggerImpl(
    props: MultiSelectTriggerProps,
    ref: React.Ref<RNView>
) {
    const {
        label,
        subLabel,
        helpIconText,
        hintText,
        required = false,
        placeholder,
        selectionTagText,
        selectedCount,
        selectionTagType,
        size,
        variant,
        disabled,
        state,
        error,
        tokens,
        showClearButton,
        testID,
        accessibilityLabel,
        onPress,
        onClear,
    } = props

    const fieldError: FieldError = error
        ? { show: Boolean(error.show), message: error.message }
        : undefined
    const fieldState = getFieldState(fieldError, disabled)
    const trigger = tokens.trigger
    const hasSelection = selectionTagText !== null

    const backgroundColor = String(
        trigger.backgroundColor[variant][state] ??
            trigger.backgroundColor[variant].closed
    )
    const border = trigger.outline[variant][state]
    const height = trigger.height[size][variant]
    const padding = trigger.padding[size][variant]
    const borderRadius = trigger.borderRadius[size][variant]

    const tagTokens = trigger.selectionTag[variant][selectionTagType]
    const chevronTokens = trigger.chevron
    const clearTokens = trigger.clearButton

    const handleClear = useCallback(
        (e?: GestureResponderEvent) => {
            e?.stopPropagation?.()
            onClear?.()
        },
        [onClear]
    )

    const showError = Boolean(fieldError?.show && fieldError?.message)
    const stateKey = fieldState as string

    return (
        <>
            {label ? (
                <Block
                    flexDirection="row"
                    alignItems="center"
                    gap={4}
                    width="100%"
                    // Web's select column gap (token `gap`) between label and trigger.
                    style={{
                        marginBottom:
                            parseDimension(tokens.gap as string | number) ?? 8,
                    }}
                    testID={testID ? `${testID}-labels` : undefined}
                >
                    <Text
                        fontSize={tokens.label.fontSize}
                        fontWeight={tokens.label.fontWeight}
                        color={String(
                            tokens.label.color[
                                stateKey as keyof typeof tokens.label.color
                            ]
                        )}
                        {...webDataSet({ element: 'input-label', id: label })}
                    >
                        {label}
                    </Text>
                    {required ? (
                        <Text
                            color={String(tokens.required.color)}
                            fontSize={tokens.label.fontSize}
                            accessibilityElementsHidden
                            importantForAccessibility="no-hide-descendants"
                            {...webDataSet({ element: 'required-icon' })}
                        >
                            *
                        </Text>
                    ) : null}
                    {subLabel ? (
                        <Text
                            fontSize={tokens.subLabel.fontSize}
                            fontWeight={tokens.subLabel.fontWeight}
                            color={String(
                                tokens.subLabel.color[
                                    stateKey as keyof typeof tokens.subLabel.color
                                ]
                            )}
                            {...webDataSet({
                                element: 'input-sublabel',
                                id: subLabel,
                            })}
                        >
                            ({subLabel})
                        </Text>
                    ) : null}
                    {helpIconText ? (
                        // Web's select labels draw the help icon at 14px in
                        // the hint colour (the select tokens carry no helpIcon).
                        <HelpIcon
                            text={helpIconText}
                            size={14}
                            color={String(
                                (
                                    tokens.hintText?.color as
                                        | Record<string, unknown>
                                        | undefined
                                )?.[stateKey] ?? '#99A0AE'
                            )}
                            testID={testID ? `${testID}-help` : undefined}
                            dataSet={{ element: 'icon' }}
                        />
                    ) : null}
                </Block>
            ) : null}
            <Pressable
                ref={ref}
                background={backgroundColor}
                border={border ? String(border) : undefined}
                borderRadius={borderRadius}
                boxShadow={trigger.boxShadow[variant]}
                paddingTop={padding.top}
                paddingRight={padding.right}
                paddingBottom={padding.bottom}
                paddingLeft={padding.left}
                flexDirection="row"
                alignItems="center"
                gap={trigger.slot.gap}
                // No fixed width, as web's trigger (width auto): it fills a
                // column (forms) and fits its content in a row (filter bars).
                height={height}
                disabled={disabled}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
                accessibilityState={{
                    disabled,
                    expanded: state === 'open',
                }}
                testID={testID}
                {...webDataSet({ element: 'multi-select-button' })}
            >
                {/* Content block: placeholder always visible (matching web);
                    selection tag renders as a sibling beside it. Both
                    share one nowrap row that truncates with ellipsis. */}
                <Block
                    flexDirection="row"
                    alignItems="center"
                    flexGrow={1}
                    flexShrink={1}
                    minWidth={0}
                    overflow="hidden"
                >
                    <Text
                        fontSize={trigger.placeholder.fontSize}
                        fontWeight={trigger.placeholder.fontWeight}
                        // Web's container trigger draws the placeholder in the
                        // label colour; the borderless one keeps the muted tone.
                        color={String(
                            variant === SelectV2Variant.CONTAINER
                                ? ((
                                      tokens.label.color as Record<
                                          string,
                                          unknown
                                      >
                                  )[disabled ? 'disabled' : 'default'] ??
                                      trigger.placeholder.color)
                                : trigger.placeholder.color
                        )}
                        style={{ flexShrink: 0 }}
                        numberOfLines={1}
                        {...webDataSet({
                            element: 'placeholder',
                            id: placeholder || 'placeholder',
                        })}
                    >
                        {placeholder}
                    </Text>

                    {hasSelection &&
                    selectionTagType === MultiSelectV2SelectionTagType.TEXT ? (
                        <Text
                            fontSize={trigger.selectedValue.fontSize}
                            fontWeight={tagTokens.fontWeight as string | number}
                            color={String(tagTokens.color)}
                            style={{
                                flexShrink: 1,
                                minWidth: 0,
                                marginLeft: 4,
                            }}
                            numberOfLines={1}
                            {...webDataSet({
                                element: 'selection-tag',
                                id: 'selection-tag',
                                badgeValue: selectionTagText ?? undefined,
                            })}
                        >
                            {selectionTagText}
                        </Text>
                    ) : null}

                    {hasSelection &&
                    selectionTagType === MultiSelectV2SelectionTagType.COUNT &&
                    tagTokens.backgroundColor !== 'transparent' ? (
                        <Block
                            backgroundColor={String(tagTokens.backgroundColor)}
                            paddingTop={tagTokens.paddingTop}
                            paddingRight={tagTokens.paddingRight}
                            paddingBottom={tagTokens.paddingBottom}
                            paddingLeft={tagTokens.paddingLeft}
                            borderRadius={4}
                            style={{ marginLeft: 4 }}
                            {...webDataSet({
                                element: 'selection-tag',
                                id: String(selectedCount),
                                badgeValue: selectedCount,
                            })}
                        >
                            <Text
                                fontSize={trigger.selectedValue.fontSize}
                                fontWeight={Number(tagTokens.fontWeight) || 500}
                                color={String(tagTokens.color)}
                            >
                                {selectedCount}
                            </Text>
                        </Block>
                    ) : null}
                </Block>

                {showClearButton && hasSelection && clearTokens ? (
                    <Pressable
                        background={String(
                            clearTokens.backgroundColor[state] ??
                                clearTokens.backgroundColor.closed
                        )}
                        border={
                            clearTokens.outline?.[state]
                                ? String(clearTokens.outline[state])
                                : undefined
                        }
                        onPress={handleClear}
                        accessibilityRole="button"
                        accessibilityLabel="Clear selection"
                        testID={testID ? `${testID}-clear` : undefined}
                        {...webDataSet({ element: 'clear-button' })}
                        width={clearTokens.width ?? 16}
                        height={clearTokens.width ?? 16}
                        flexDirection="row"
                        alignItems="center"
                        justifyContent="center"
                    >
                        <X size={12} color={String(clearTokens.color)} />
                    </Pressable>
                ) : null}

                <Block
                    flexShrink={0}
                    {...webDataSet({ element: 'chevron-icon' })}
                >
                    <ChevronDown
                        size={chevronTokens.iconSize ?? 16}
                        color={String(trigger.placeholder.color)}
                    />
                </Block>
            </Pressable>
            {showError ? (
                <Block
                    width="100%"
                    testID={testID ? `${testID}-footer` : undefined}
                >
                    <Text
                        accessibilityLiveRegion="polite"
                        color={String(tokens.errorMessage.color)}
                        fontSize={tokens.errorMessage.fontSize}
                        fontWeight={tokens.errorMessage.fontWeight}
                        {...webDataSet({
                            element: 'form-error',
                            id: fieldError?.message,
                        })}
                    >
                        {fieldError?.message}
                    </Text>
                </Block>
            ) : hintText ? (
                <Block
                    width="100%"
                    testID={testID ? `${testID}-footer` : undefined}
                >
                    <Text
                        color={String(tokens.hintText.color.default)}
                        fontSize={tokens.hintText.fontSize}
                        fontWeight={tokens.hintText.fontWeight}
                        {...webDataSet({ element: 'hint-text', id: hintText })}
                    >
                        {hintText}
                    </Text>
                </Block>
            ) : null}
        </>
    )
}

export const MultiSelectTrigger = memo(
    forwardRef(MultiSelectTriggerImpl)
) as MemoExoticComponent<
    ForwardRefExoticComponent<
        MultiSelectTriggerProps & { ref?: React.Ref<RNView> }
    >
>
MultiSelectTrigger.displayName = 'MultiSelectTrigger'
