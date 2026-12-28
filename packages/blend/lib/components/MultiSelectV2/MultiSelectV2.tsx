import React, { useCallback, useId, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { styled } from 'styled-components'
import type { AriaAttributes } from 'react'
import Block from '../Primitives/Block/Block'
import PrimitiveButton from '../Primitives/PrimitiveButton/PrimitiveButton'
import InputLabels from '../Inputs/utils/InputLabels/InputLabels'
import InputFooter from '../Inputs/utils/InputFooter/InputFooter'
import { useBreakpoints } from '../../hooks/useBreakPoints'
import { BREAKPOINTS } from '../../breakpoints/breakPoints'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import { useDropdownInteractionLock } from '../../hooks'
import { useErrorShake } from '../common/useErrorShake'
import {
    errorShakeAnimation,
    getErrorShakeStyle,
} from '../common/error.animations'
import { setupAccessibility } from '../SingleSelect/utils'
import { FOUNDATION_THEME } from '../../tokens'
import type { MultiSelectV2TokensType } from './multiSelectV2.tokens'
import {
    MultiSelectV2SelectionTagType,
    MultiSelectV2Size,
    MultiSelectV2Variant,
    type MultiSelectV2GroupType,
    type MultiSelectV2Props,
} from './multiSelectV2.types'
import MultiSelectV2Menu from './MultiSelectV2Menu'
import MultiSelectV2Trigger from './MultiSelectV2Trigger'
import MobileMultiSelectV2 from './MobileMultiSelectV2'
import {
    getAllAvailableValues,
    getMultiSelectBorderRadius,
    getMultiSelectCrossBorderRadius,
    getMultiSelectV2ValueLabelMap,
} from './utils'
import { hasSubMenuItems } from '../Select/selectUtils'
import {
    clampScopeToMaxSelections,
    emitLegacyScopeChanges,
    getNextSelectionAfterToggle,
    getNextSelectionForScope,
} from '../shared/multiSelectSelection'
import { SELECT_MESSAGES } from '../../i18n/catalog/select.messages'
import { useMessages } from '../../i18n/useMessages'

const Wrapper = styled(Block)`
    ${errorShakeAnimation}
`

const MultiSelectV2 = ({
    selectedValues,
    onChange,
    onSelectionChange,
    items = [],
    label,
    subLabel,
    helpIconText,
    required,
    variant = MultiSelectV2Variant.CONTAINER,
    selectionTagType = MultiSelectV2SelectionTagType.COUNT,
    slot,
    hintText,
    placeholder,
    size = MultiSelectV2Size.MD,
    // No placeholder here: the menu resolves it, so a provider `t` reaches it.
    search = { show: true },
    enableSelectAll = false,
    selectAllText: selectAllTextProp,
    maxSelections,
    customTrigger,
    usePanelOnMobile = true,
    triggerDimensions = {
        width: 'auto',
        minWidth: 'auto',
        maxWidth: 'auto',
    },
    menuDimensions,
    menuPosition,
    inline = false,
    error = {},
    showActionButtons,
    primaryAction,
    secondaryAction,
    showItemDividers = false,
    showHeaderBorder = false,
    enableVirtualization = false,
    virtualListItemHeight = 48,
    virtualListOverscan = 5,
    onEndReached,
    endReachedThreshold,
    hasMore,
    loadingComponent,
    skeleton = {
        count: 3,
        show: false,
        variant: 'pulse',
    },
    allowCustomValue = false,
    customValueLabel: customValueLabelProp,
    showClearButton,
    onClearAllClick,
    onOpenChange,
    multiSelectGroupPosition,
    menuFooter,
    ...rest
}: MultiSelectV2Props) => {
    const { m, pick } = useMessages(SELECT_MESSAGES)
    // The menus resolve the display text themselves; they get the raw prop so
    // their select-all `data-id` can fall back to the English default rather
    // than inheriting an already-translated string.
    const customValueLabel = pick(
        customValueLabelProp,
        'select.label.custom-value'
    )
    const { disabled, name, ...buttonRest } = rest as {
        disabled?: boolean
        name?: string
        onFocus?: React.FocusEventHandler<HTMLButtonElement>
        onBlur?: React.FocusEventHandler<HTMLButtonElement>
        [key: string]: unknown
    }

    const breakpoints = useBreakpoints(BREAKPOINTS)
    const isSmallScreen = breakpoints.breakPointLabel === 'sm'
    const isContainer = variant === MultiSelectV2Variant.CONTAINER
    const multiSelectTokens =
        useResponsiveTokens<MultiSelectV2TokensType>('MULTI_SELECT_V2')
    const [open, setOpen] = useState(false)
    const safeItems = items ?? []
    const valueLabelMap = useMemo(
        () => getMultiSelectV2ValueLabelMap(safeItems),
        [safeItems]
    )
    // The trigger's aria-haspopup must match the popup's role: submenus keep
    // the Radix `menu` contract, flat dropdowns are a `listbox`.
    const hasSubMenu = useMemo(() => hasSubMenuItems(safeItems), [safeItems])
    const shouldVirtualize = enableVirtualization && safeItems.length > 20
    const shouldShowClearButton =
        (showClearButton ?? isContainer) && selectedValues.length > 0
    const shouldShowActionButtons =
        showActionButtons !== undefined
            ? showActionButtons
            : !!(primaryAction || secondaryAction)
    const shouldShake = useErrorShake(error?.show || false)

    const generatedId = useId()
    const {
        uniqueName,
        labelId,
        hintTextId,
        errorMessageId,
        menuId,
        ariaAttributes,
    } = setupAccessibility({
        name,
        generatedId,
        label,
        hintText,
        error: error.show,
        errorMessage: error.message,
        prefix: 'multiselectv2',
        needsMenuId: true,
    })

    // The visible label only mounts in the container variant (and not on
    // small screens at LG). `setupAccessibility` points aria-labelledby at
    // the label id whenever a `label` prop is given, so drop that reference
    // when the element is not in the DOM: a dangling idref names nothing.
    // A consumer-provided aria-labelledby is kept as-is.
    const isLabelRendered =
        isContainer && (!isSmallScreen || size !== MultiSelectV2Size.LG)
    const ownLabelledBy = ariaAttributes['aria-labelledby'] as
        | string
        | undefined
    const triggerLabelledBy =
        ownLabelledBy === labelId && !isLabelRendered
            ? undefined
            : ownLabelledBy

    const triggerAriaAttributes: Pick<
        AriaAttributes,
        'aria-describedby' | 'aria-labelledby' | 'aria-label' | 'aria-invalid'
    > = {
        'aria-describedby': ariaAttributes['aria-describedby'] as
            | string
            | undefined,
        'aria-labelledby': triggerLabelledBy,
        // A combobox cannot be named from its content. Without a resolvable
        // aria-labelledby (or an explicit aria-label), name it from the
        // `label` text, then the placeholder, rather than shipping an
        // unnamed combobox.
        'aria-label':
            (ariaAttributes['aria-label'] as string | undefined) ||
            (triggerLabelledBy ? undefined : label || placeholder),
        'aria-invalid': ariaAttributes['aria-invalid'] as boolean | undefined,
    }

    // The popup listbox mirrors whatever names the trigger.
    const menuAriaLabelledBy = triggerLabelledBy

    const handleOpenChange = useCallback(
        (isOpen: boolean) => {
            setOpen(isOpen)
            onOpenChange?.(isOpen)
        },
        [onOpenChange]
    )

    const handleClearClick = useCallback(() => {
        if (onClearAllClick) {
            onClearAllClick()
            return
        }
        onChange?.([])
        onSelectionChange?.([])
    }, [onClearAllClick, onChange, onSelectionChange])

    const handleClearKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleClearClick()
            }
        },
        [handleClearClick]
    )

    useDropdownInteractionLock(!isSmallScreen && open)

    const handleItemSelect = (value: string) => {
        const nextSelection = getNextSelectionAfterToggle(selectedValues, value)
        onChange?.(value)
        onSelectionChange?.(nextSelection)
    }

    const handleBulkSelection = (
        selectAll: boolean,
        filteredItems: MultiSelectV2GroupType[]
    ) => {
        const availableValues = getAllAvailableValues(filteredItems)
        const scopedValues = selectAll
            ? clampScopeToMaxSelections(
                  selectedValues,
                  availableValues,
                  maxSelections
              )
            : availableValues
        const nextSelection = getNextSelectionForScope(
            selectedValues,
            scopedValues,
            selectAll
        )
        emitLegacyScopeChanges(
            selectAll,
            scopedValues,
            selectedValues,
            onChange ? (value) => onChange(value) : undefined
        )
        onSelectionChange?.(nextSelection)
    }

    const mobileSharedProps = {
        selectedValues,
        onChange,
        onSelectionChange,
        items: safeItems,
        label,
        subLabel,
        helpIconText,
        required,
        variant,
        selectionTagType,
        slot,
        hintText,
        placeholder,
        size,
        search,
        enableSelectAll,
        selectAllText: selectAllTextProp,
        maxSelections,
        customTrigger,
        error,
        showActionButtons: shouldShowActionButtons,
        primaryAction: primaryAction
            ? {
                  ...primaryAction,
                  onClick: () => primaryAction.onClick(selectedValues),
              }
            : undefined,
        secondaryAction,
        showItemDividers,
        showHeaderBorder,
        enableVirtualization: shouldVirtualize,
        virtualListItemHeight,
        virtualListOverscan,
        onEndReached,
        endReachedThreshold,
        hasMore,
        loadingComponent,
        skeleton,
        allowCustomValue,
        customValueLabel,
        onOpenChange,
        triggerDimensions,
        disabled,
        name,
        ...buttonRest,
    }

    if (isSmallScreen && usePanelOnMobile) {
        return <MobileMultiSelectV2 {...mobileSharedProps} />
    }

    const borderRadius = getMultiSelectBorderRadius(
        size,
        variant,
        multiSelectGroupPosition,
        multiSelectTokens,
        shouldShowClearButton
    )
    const clearButtonBorder = getMultiSelectCrossBorderRadius(
        size,
        variant,
        multiSelectGroupPosition,
        multiSelectTokens
    )
    const clearButtonState: 'error' | 'closed' = error.show ? 'error' : 'closed'
    const clearButtonOutline =
        multiSelectTokens.trigger.clearButton?.outline?.[clearButtonState] ??
        multiSelectTokens.trigger.outline[variant][
            error.show ? 'error' : 'closed'
        ]

    return (
        <Block
            data-multi-select="multi-select"
            data-status={disabled ? 'disabled' : 'enabled'}
            width={triggerDimensions?.width}
            maxWidth={triggerDimensions?.maxWidth}
            display="flex"
            flexDirection="column"
            gap={multiSelectTokens.gap}
        >
            {isContainer &&
                (!isSmallScreen || size !== MultiSelectV2Size.LG) && (
                    <InputLabels
                        label={label}
                        sublabel={subLabel}
                        helpIconHintText={helpIconText}
                        name={uniqueName}
                        required={required}
                        tokens={multiSelectTokens}
                        labelId={labelId}
                    />
                )}

            <Block
                display="flex"
                {...((!inline || isContainer) && {
                    height: multiSelectTokens.trigger.height[size][variant],
                    maxHeight: multiSelectTokens.trigger.height[size][variant],
                })}
            >
                <Wrapper
                    position="relative"
                    style={getErrorShakeStyle(shouldShake)}
                    width={triggerDimensions?.width}
                    maxWidth={triggerDimensions?.maxWidth}
                    minWidth={triggerDimensions?.minWidth}
                    display="flex"
                    alignItems={shouldShowClearButton ? 'stretch' : 'center'}
                >
                    <MultiSelectV2Menu
                        skeleton={skeleton}
                        items={safeItems}
                        selected={selectedValues}
                        onSelect={handleItemSelect}
                        disabled={disabled}
                        search={search}
                        enableSelectAll={enableSelectAll}
                        selectAllText={selectAllTextProp}
                        maxSelections={maxSelections}
                        onSelectAll={
                            enableSelectAll ? handleBulkSelection : undefined
                        }
                        menuDimensions={menuDimensions}
                        menuPosition={menuPosition}
                        open={open}
                        onOpenChange={handleOpenChange}
                        showActionButtons={shouldShowActionButtons}
                        primaryAction={
                            primaryAction
                                ? {
                                      ...primaryAction,
                                      onClick: () =>
                                          primaryAction.onClick(selectedValues),
                                  }
                                : undefined
                        }
                        secondaryAction={secondaryAction}
                        enableVirtualization={shouldVirtualize}
                        virtualListItemHeight={virtualListItemHeight}
                        virtualListOverscan={virtualListOverscan}
                        onEndReached={onEndReached}
                        endReachedThreshold={endReachedThreshold}
                        hasMore={hasMore}
                        loadingComponent={loadingComponent}
                        menuId={menuId}
                        size={size}
                        variant={variant}
                        trigger={
                            customTrigger || (
                                <MultiSelectV2Trigger
                                    selectedValues={selectedValues}
                                    slot={slot}
                                    variant={variant}
                                    size={size}
                                    isSmallScreen={isSmallScreen}
                                    name={uniqueName}
                                    label={label ?? ''}
                                    placeholder={placeholder ?? ''}
                                    required={required ?? false}
                                    selectionTagType={selectionTagType}
                                    valueLabelMap={valueLabelMap}
                                    fallbackToValue={
                                        search?.searchText !== undefined
                                    }
                                    open={open}
                                    menuId={menuId}
                                    popupRole={hasSubMenu ? 'menu' : 'listbox'}
                                    multiSelectTokens={multiSelectTokens}
                                    inline={inline}
                                    error={error.show}
                                    disabled={disabled}
                                    triggerDimensions={triggerDimensions}
                                    borderRadius={borderRadius}
                                    {...triggerAriaAttributes}
                                    {...buttonRest}
                                />
                            )
                        }
                        allowCustomValue={allowCustomValue}
                        customValueLabel={customValueLabel}
                        menuFooter={menuFooter}
                        ariaLabelledBy={menuAriaLabelledBy}
                        ariaLabel={
                            triggerAriaAttributes['aria-label'] as
                                | string
                                | undefined
                        }
                    />

                    {shouldShowClearButton && (
                        <PrimitiveButton
                            disabled={disabled}
                            data-element="clear-button"
                            type="button"
                            borderRadius={clearButtonBorder.borderRadius}
                            backgroundColor={
                                multiSelectTokens.trigger.clearButton
                                    ?.backgroundColor?.[clearButtonState] ??
                                FOUNDATION_THEME.colors.gray[0]
                            }
                            contentCentered
                            height="100%"
                            minHeight={
                                multiSelectTokens.trigger.height[size][variant]
                            }
                            style={{
                                aspectRatio: 1,
                                opacity: 1,
                                cursor: disabled ? 'not-allowed' : 'pointer',
                            }}
                            onClick={handleClearClick}
                            onKeyDown={handleClearKeyDown}
                            aria-label={
                                label
                                    ? m('select.a11y.clear-selection-for', {
                                          label,
                                      })
                                    : m('select.a11y.clear-selection')
                            }
                            tabIndex={disabled ? -1 : 0}
                            outline={clearButtonOutline}
                            _hover={{
                                backgroundColor:
                                    multiSelectTokens.trigger.clearButton
                                        ?.backgroundColor?.hover ??
                                    FOUNDATION_THEME.colors.gray[25],
                            }}
                            _focus={{
                                backgroundColor:
                                    multiSelectTokens.trigger.clearButton
                                        ?.backgroundColor?.focus ??
                                    FOUNDATION_THEME.colors.gray[25],
                                outline: `1px solid ${FOUNDATION_THEME.colors.gray[400]} !important`,
                            }}
                        >
                            <X
                                size={16}
                                aria-hidden="true"
                                color={
                                    disabled
                                        ? (multiSelectTokens.label?.color
                                              ?.disabled ??
                                          FOUNDATION_THEME.colors.gray[400])
                                        : (multiSelectTokens.trigger.clearButton
                                              ?.color ??
                                          FOUNDATION_THEME.colors.gray[400])
                                }
                            />
                        </PrimitiveButton>
                    )}
                </Wrapper>
            </Block>

            {isContainer && (
                <InputFooter
                    hintText={hintText}
                    error={error.show}
                    errorMessage={error.message}
                    tokens={multiSelectTokens}
                    hintTextId={hintTextId}
                    errorMessageId={errorMessageId}
                />
            )}
        </Block>
    )
}

MultiSelectV2.displayName = 'MultiSelectV2'

export default MultiSelectV2
