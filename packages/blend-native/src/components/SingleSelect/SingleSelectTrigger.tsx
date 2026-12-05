import React, {
    forwardRef,
    memo,
    type ForwardRefExoticComponent,
    type MemoExoticComponent,
} from 'react'
import { ChevronDown } from 'lucide-react-native'
import type { View as RNView } from 'react-native'
import {
    SelectV2Variant,
    SelectV2Size,
    type SingleSelectV2TokensType,
} from '@juspay/blend-design-system/node'
import { Pressable } from '../../primitives/Pressable'
import { Text } from '../../primitives/Text'
import { Block } from '../../primitives/Block'
import { parseDimension } from '../../adapters/cssStringAdapter'
import { HelpIcon } from '../shared/field/HelpIcon'
import { webDataSet } from '../../primitives/dataSet'
import { Slot } from '../../primitives/Slot'
import { getFieldState, type FieldError } from '../shared/field/fieldState'
import type { DropdownTriggerState } from '../shared/dropdown/dropdown.types'
import type { SelectV2ErrorState } from '@juspay/blend-design-system/node'

export type SingleSelectTriggerProps = {
    label?: string
    subLabel?: string
    helpIconText?: string
    hintText?: string
    required?: boolean
    placeholder: string
    selectedLabel?: string
    size: SelectV2Size
    variant: SelectV2Variant
    inline?: boolean
    disabled: boolean
    state: DropdownTriggerState
    /**
     * Whether the menu is open: the web trigger's `data-state`, which Radix
     * sets open/closed whatever the error state (`state` folds error in).
     */
    open?: boolean
    error?: SelectV2ErrorState
    tokens: SingleSelectV2TokensType
    slot?: React.ReactNode
    testID?: string
    accessibilityLabel?: string
    onPress?: () => void
}

function SingleSelectTriggerImpl(
    props: SingleSelectTriggerProps,
    ref: React.Ref<RNView>
) {
    const {
        label,
        subLabel,
        helpIconText,
        hintText,
        required = false,
        placeholder,
        selectedLabel,
        size,
        variant,
        inline = false,
        disabled,
        state,
        open = state === 'open',
        error,
        tokens,
        slot,
        testID,
        accessibilityLabel,
        onPress,
    } = props

    const fieldError: FieldError = error
        ? { show: Boolean(error.show), message: error.message }
        : undefined
    const fieldState = getFieldState(fieldError, disabled)
    const trigger = tokens.trigger

    const backgroundColor = String(
        trigger.backgroundColor[variant][state] ??
            trigger.backgroundColor[variant].closed
    )
    const border = trigger.outline[variant][state]
    // Web: `(!inline || isContainer)` gates the trigger's padding, background
    // and height — an inline borderless trigger is just its content.
    const bare = inline && variant !== SelectV2Variant.CONTAINER
    const height = bare ? undefined : trigger.height[size][variant]
    const padding = bare
        ? { top: 0, right: 0, bottom: 0, left: 0 }
        : trigger.padding[size][variant]
    const borderRadius = trigger.borderRadius[size][variant]

    const showSelected = Boolean(selectedLabel)
    const textColor = showSelected
        ? String(trigger.selectedValue.color)
        : String(trigger.placeholder.color)
    const fontSize = showSelected
        ? trigger.selectedValue.fontSize
        : trigger.placeholder.fontSize
    const fontWeight = showSelected
        ? trigger.selectedValue.fontWeight
        : trigger.placeholder.fontWeight

    const showError = Boolean(fieldError?.show && fieldError?.message)
    const stateKey = fieldState as string

    return (
        <>
            {label ? (
                <Block
                    flexDirection="row"
                    alignItems="center"
                    gap={4}
                    width={bare ? undefined : '100%'}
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
                background={bare ? 'transparent' : backgroundColor}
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
                width="100%"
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
                {...webDataSet({
                    element: 'single-select-button',
                    state: open ? 'open' : 'closed',
                })}
            >
                {slot ? (
                    <Slot
                        maxHeight={trigger.slot.width}
                        hidden
                        dataSet={{ element: 'icon' }}
                    >
                        {slot}
                    </Slot>
                ) : null}
                <Text
                    fontSize={fontSize}
                    fontWeight={fontWeight}
                    color={textColor}
                    style={{ flex: 1, flexShrink: 1 }}
                    numberOfLines={1}
                    {...webDataSet({
                        element: 'placeholder',
                        id: showSelected ? selectedLabel : placeholder,
                    })}
                >
                    {showSelected ? selectedLabel : placeholder}
                </Text>
                {/* Web wraps the chevron in a `data-element="chevron-icon"` box. */}
                <Block
                    flexShrink={0}
                    {...webDataSet({ element: 'chevron-icon' })}
                >
                    <ChevronDown
                        size={16}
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

export const SingleSelectTrigger = memo(
    forwardRef(SingleSelectTriggerImpl)
) as MemoExoticComponent<
    ForwardRefExoticComponent<
        SingleSelectTriggerProps & { ref?: React.Ref<RNView> }
    >
>
SingleSelectTrigger.displayName = 'SingleSelectTrigger'
