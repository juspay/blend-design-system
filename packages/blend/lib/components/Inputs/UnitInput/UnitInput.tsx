import { useEffect, useRef, useState, useId } from 'react'
import { UnitInputSize, type UnitInputProps, UnitPosition } from './types'
import Text from '../../Text/Text'
import Block from '../../Primitives/Block/Block'
import InputLabels from '../utils/InputLabels/InputLabels'
import PrimitiveInput from '../../Primitives/PrimitiveInput/PrimitiveInput'
import InputFooter from '../utils/InputFooter/InputFooter'
import type { UnitInputTokensType } from './unitInput.tokens'
import { useBreakpoints } from '../../../hooks/useBreakPoints'
import { BREAKPOINTS } from '../../../breakpoints/breakPoints'
import FloatingLabels from '../utils/FloatingLabels/FloatingLabels'
import { toPixels } from '../../../global-utils/GlobalUtils'
import { useResponsiveTokens } from '../../../hooks/useResponsiveTokens'
import { useTheme } from '../../../context/ThemeContext'
import { useErrorShake } from '../../common/useErrorShake'
import {
    getErrorShakeStyle,
    errorShakeAnimation,
} from '../../common/error.animations'
import { styled } from 'styled-components'
import { useMessages } from '../../../i18n/useMessages'
import { INPUT_MESSAGES } from '../../../i18n/catalog/input.messages'

const Wrapper = styled(Block)`
    ${errorShakeAnimation}
`

const UnitInput = ({
    value,
    onChange,
    min,
    max,
    step,
    error = false,
    errorMessage,
    required,
    disabled,
    size = UnitInputSize.MEDIUM,
    placeholder,
    sublabel,
    helpIconHintText,
    label: labelProp,
    hintText,
    leftSlot,
    rightSlot,
    unit,
    unitPosition = UnitPosition.RIGHT,
    name,
    onFocus,
    onBlur,
    ...rest
}: UnitInputProps) => {
    const { pick } = useMessages(INPUT_MESSAGES)
    // The visible label (and accessible name) follows the locale; the
    // `data-unitinput` selector keeps the English default so it is stable.
    const label = pick(labelProp, 'input.label.number-input')
    const dataLabel = labelProp === undefined ? 'Number Input' : labelProp
    const { foundationTokens } = useTheme()
    const unitInputTokens =
        useResponsiveTokens<UnitInputTokensType>('UNIT_INPUT')

    const [leftSlotWidth, setLeftSlotWidth] = useState(0)
    const [rightSlotWidth, setRightSlotWidth] = useState(0)
    const [unitWidth, setUnitWidth] = useState(0)
    const [isFocused, setIsFocused] = useState(false)
    const shouldShake = useErrorShake(error)
    const { breakPointLabel } = useBreakpoints(BREAKPOINTS)
    const isSmallScreen = breakPointLabel === 'sm'

    const inputFocusedOrWithValue = isFocused || value !== undefined
    const isSmallScreenWithLargeSize =
        isSmallScreen && size === UnitInputSize.LARGE

    const paddingX = toPixels(unitInputTokens.inputContainer.padding.x[size])
    const paddingY =
        toPixels(unitInputTokens.inputContainer.padding.y[size]) +
        (isSmallScreenWithLargeSize ? 0.5 : 1)

    const generatedId = useId()
    const inputId = rest.id || generatedId
    const errorId = `${inputId}-error`
    const hintId = `${inputId}-hint`

    const leftSlotRef = useRef<HTMLDivElement>(null)
    const rightSlotRef = useRef<HTMLDivElement>(null)
    const unitRef = useRef<HTMLDivElement>(null)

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
        const nextUnitWidth = unitRef.current?.offsetWidth ?? 0
        if (nextUnitWidth !== unitWidth) {
            setUnitWidth(nextUnitWidth)
        }
    }, [leftSlot, rightSlot, unit, leftSlotWidth, rightSlotWidth, unitWidth])

    const paddingInlineStart =
        (!leftSlot && unitPosition !== UnitPosition.LEFT
            ? paddingY
            : (unitPosition === UnitPosition.LEFT ? unitWidth + 8 : 8) +
              (leftSlot ? leftSlotWidth + 8 : 0)) + 4

    const paddingInlineEnd =
        !rightSlot && unitPosition !== UnitPosition.RIGHT
            ? paddingY
            : (unitPosition === UnitPosition.RIGHT ? unitWidth + 8 : 0) +
              (rightSlot ? rightSlotWidth + 8 : 0)

    const RightUnitSlot = () => {
        return (
            <Block
                data-element="unit"
                data-id={unit || 'unit'}
                ref={unitRef}
                position="absolute"
                top={0}
                right={0}
                bottom={0}
                paddingX={unitInputTokens.inputContainer.unit.padding[size]}
                margin={1}
                contentCentered
                backgroundColor={
                    unitInputTokens.inputContainer.unit.backgroundColor.default
                }
                borderLeft={unitInputTokens.inputContainer.border.default}
                borderRadius={`0px ${unitInputTokens.inputContainer.borderRadius[size]} ${unitInputTokens.inputContainer.borderRadius[size]} 0px`}
            >
                <Text
                    fontSize={
                        unitInputTokens.inputContainer.unit.fontSize[size]
                    }
                    fontWeight={
                        unitInputTokens.inputContainer.unit.fontWeight[size]
                    }
                    color={
                        unitInputTokens.inputContainer.unit.color[
                            disabled ? 'disabled' : 'default'
                        ]
                    }
                >
                    {unit}
                </Text>
            </Block>
        )
    }

    const LeftUnitSlot = () => {
        return (
            <Block
                ref={unitRef}
                position="absolute"
                top={0}
                left={0}
                bottom={0}
                paddingX={unitInputTokens.inputContainer.unit.padding[size]}
                margin={1}
                contentCentered
                backgroundColor={
                    unitInputTokens.inputContainer.unit.backgroundColor.default
                }
                borderRight={unitInputTokens.inputContainer.border.default}
                borderRadius={`${unitInputTokens.inputContainer.borderRadius[size]} 0px 0px ${unitInputTokens.inputContainer.borderRadius[size]}`}
            >
                <Text
                    fontSize={
                        unitInputTokens.inputContainer.unit.fontSize[size]
                    }
                    fontWeight={
                        unitInputTokens.inputContainer.unit.fontWeight[size]
                    }
                    color={
                        unitInputTokens.inputContainer.unit.color[
                            disabled ? 'disabled' : 'default'
                        ]
                    }
                >
                    {unit}
                </Text>
            </Block>
        )
    }

    return (
        <Block
            data-unitinput={dataLabel || 'unitinput'}
            data-status={disabled ? 'disabled' : 'enabled'}
            data-component-field-wrapper={`field-${name}`}
            display="flex"
            flexDirection="column"
            gap={8}
            width="100%"
        >
            {(!isSmallScreen || size !== UnitInputSize.LARGE) && (
                <InputLabels
                    label={label}
                    sublabel={sublabel}
                    helpIconHintText={helpIconHintText}
                    name={name}
                    inputId={inputId}
                    required={required}
                    tokens={unitInputTokens}
                />
            )}
            <Wrapper
                position="relative"
                width={'100%'}
                display="flex"
                borderRadius={8}
                style={getErrorShakeStyle(shouldShake)}
            >
                {leftSlot && (
                    <Block
                        data-element="left-slot"
                        ref={leftSlotRef}
                        position="absolute"
                        top={paddingY}
                        left={
                            unitPosition === UnitPosition.LEFT
                                ? unitWidth + 8
                                : paddingX
                        }
                        bottom={paddingY}
                        contentCentered
                    >
                        {leftSlot}
                    </Block>
                )}
                {rightSlot && (
                    <Block
                        data-element="right-slot"
                        ref={rightSlotRef}
                        position="absolute"
                        top={paddingY}
                        right={
                            unitPosition === UnitPosition.RIGHT
                                ? unitWidth + 8
                                : paddingX
                        }
                        bottom={paddingY}
                        contentCentered
                    >
                        {rightSlot}
                    </Block>
                )}

                {unitPosition === UnitPosition.RIGHT && <RightUnitSlot />}
                {unitPosition === UnitPosition.LEFT && <LeftUnitSlot />}
                {label && isSmallScreenWithLargeSize && (
                    <Block
                        position="absolute"
                        top={inputFocusedOrWithValue ? paddingY : '50%'}
                        left={toPixels(paddingInlineStart)}
                        height={'max-content'}
                        style={{
                            transition: 'all 0.2s ease-in-out',
                            transform: 'translateY(-50%)',
                            transformOrigin: 'left center',
                            pointerEvents: 'none',
                            zIndex: 1,
                        }}
                    >
                        <FloatingLabels
                            label={label}
                            required={required || false}
                            name={name || ''}
                            isFocused={inputFocusedOrWithValue}
                            labelColor={
                                unitInputTokens.label.color[
                                    disabled
                                        ? 'disabled'
                                        : error
                                          ? 'error'
                                          : 'default'
                                ]
                            }
                            requiredColor={unitInputTokens.required.color}
                        />
                    </Block>
                )}
                <PrimitiveInput
                    id={inputId}
                    placeholderColor={
                        unitInputTokens.placeholder?.color ??
                        foundationTokens.colors.gray[400]
                    }
                    type="number"
                    lineHeight={foundationTokens.unit[20]}
                    placeholder={isSmallScreenWithLargeSize ? '' : placeholder}
                    value={value}
                    onChange={onChange}
                    step={step}
                    min={min}
                    max={max}
                    name={name}
                    paddingInlineStart={paddingInlineStart}
                    paddingInlineEnd={paddingInlineEnd}
                    paddingTop={
                        label &&
                        isSmallScreenWithLargeSize &&
                        inputFocusedOrWithValue
                            ? paddingY * 1.5
                            : paddingY
                    }
                    paddingBottom={
                        label &&
                        isSmallScreenWithLargeSize &&
                        inputFocusedOrWithValue
                            ? paddingY / 2
                            : paddingY
                    }
                    required={required}
                    aria-required={required ? 'true' : undefined}
                    aria-invalid={error ? 'true' : 'false'}
                    borderRadius={
                        unitInputTokens.inputContainer.borderRadius[size]
                    }
                    border={
                        unitInputTokens.inputContainer.border[
                            error ? 'error' : 'default'
                        ]
                    }
                    fontSize={unitInputTokens.inputContainer.fontSize[size]}
                    fontWeight={unitInputTokens.inputContainer.fontWeight[size]}
                    outline="none"
                    width={'100%'}
                    backgroundColor={
                        unitInputTokens.inputContainer.backgroundColor[
                            error ? 'error' : 'default'
                        ]
                    }
                    transition="border 200ms ease-in-out, box-shadow 200ms ease-in-out, background-color 200ms ease-in-out"
                    placeholderStyles={{
                        transition: 'opacity 150ms ease-out',
                        opacity: isFocused ? 0 : 1,
                    }}
                    _hover={{
                        border: unitInputTokens.inputContainer.border[
                            error ? 'error' : 'hover'
                        ],
                        backgroundColor:
                            unitInputTokens.inputContainer.backgroundColor[
                                error ? 'error' : 'hover'
                            ],
                    }}
                    color={
                        unitInputTokens.inputContainer.color[
                            disabled ? 'disabled' : 'default'
                        ]
                    }
                    _focusVisible={{
                        border: unitInputTokens.inputContainer.border[
                            error ? 'error' : 'focus'
                        ],
                        outline: 'none !important',
                        boxShadow: foundationTokens.shadows.focusPrimary,
                        backgroundColor:
                            unitInputTokens.inputContainer.backgroundColor
                                .focus,
                    }}
                    _focus={{
                        border: unitInputTokens.inputContainer.border[
                            error ? 'error' : 'focus'
                        ],
                        outline: 'none !important',
                        boxShadow: foundationTokens.shadows.focusPrimary,
                        backgroundColor:
                            unitInputTokens.inputContainer.backgroundColor
                                .focus,
                    }}
                    disabled={disabled}
                    _disabled={{
                        backgroundColor:
                            unitInputTokens.inputContainer.backgroundColor
                                .disabled,
                        border: unitInputTokens.inputContainer.border.disabled,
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
                    {...rest}
                />
            </Wrapper>
            <InputFooter
                error={error}
                errorMessage={errorMessage}
                hintText={hintText}
                errorId={errorId}
                hintId={hintId}
                tokens={unitInputTokens}
            />
        </Block>
    )
}

export default UnitInput
