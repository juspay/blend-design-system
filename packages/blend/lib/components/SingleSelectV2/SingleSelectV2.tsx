import { isValidElement, useCallback, useId, useMemo, useState } from 'react'
import type { AriaAttributes } from 'react'
import InputFooter from '../Inputs/utils/InputFooter/InputFooter'
import InputLabels from '../Inputs/utils/InputLabels/InputLabels'
import Block from '../Primitives/Block/Block'
import {
    SingleSelectV2Size,
    SingleSelectV2Variant,
    type SingleSelectV2Props,
} from './singleSelectV2.types'
import SingleSelectV2Menu from './SingleSelectV2Menu'
import SingleSelectV2Trigger from './SingleSelectV2Trigger'
import type { SingleSelectV2TokensType } from './singleSelectV2.tokens'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import { useBreakpoints } from '../../hooks/useBreakPoints'
import { BREAKPOINTS } from '../../breakpoints/breakPoints'
import MobileSingleSelectV2 from './MobileSingleSelectV2'
import {
    getSingleSelectV2BorderRadius,
    getSingleSelectV2ValueLabelMap,
    setupAccessibility,
} from './utils'
import { hasSubMenuItems } from '../Select/selectUtils'
import { useDropdownInteractionLock } from '../../hooks'
import { SELECT_MESSAGES } from '../../i18n/catalog/select.messages'
import { useMessages } from '../../i18n/useMessages'

const SingleSelectV2 = ({
    label,
    subLabel,
    hintText,
    required,
    helpIconText,
    placeholder,
    error = {},
    size = SingleSelectV2Size.MD,
    items = [],
    variant = SingleSelectV2Variant.CONTAINER,
    open: controlledOpen,
    onOpenChange: onControlledOpenChange,
    selected,
    onSelect,
    search,
    slot,
    customTrigger,
    usePanelOnMobile = true,
    menuPosition,
    menuDimensions,
    triggerDimensions = {
        width: 'auto',
        minWidth: 'auto',
        maxWidth: 'auto',
    },
    inline = false,
    enableVirtualization,
    virtualListItemHeight,
    virtualListOverscan,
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
    singleSelectGroupPosition,
    menuFooter,
    ...rest
}: SingleSelectV2Props) => {
    const { pick } = useMessages(SELECT_MESSAGES)
    const customValueLabel = pick(
        customValueLabelProp,
        'select.label.custom-value'
    )
    const { disabled, name, ...buttonRest } = rest as {
        disabled?: boolean
        name?: string
        [key: string]: unknown
    }

    const breakpoints = useBreakpoints(BREAKPOINTS)
    const isSmallScreen = breakpoints.breakPointLabel === 'sm'
    const isContainer = variant === SingleSelectV2Variant.CONTAINER

    const singleSelectTokens =
        useResponsiveTokens<SingleSelectV2TokensType>('SINGLE_SELECT_V2')

    if (customTrigger !== undefined && !isValidElement(customTrigger)) {
        throw new Error(
            'SingleSelectV2: customTrigger must be a valid React element.'
        )
    }

    const [internalOpen, setInternalOpen] = useState(false)
    const open =
        controlledOpen !== undefined ? Boolean(controlledOpen) : internalOpen

    const handleOpenChange = useCallback(
        (nextOpen: boolean) => {
            if (controlledOpen === undefined) setInternalOpen(nextOpen)
            onControlledOpenChange?.(nextOpen)
        },
        [controlledOpen, onControlledOpenChange]
    )

    const valueLabelMap = useMemo(
        () => getSingleSelectV2ValueLabelMap(items),
        [items]
    )
    // The trigger's aria-haspopup must match the popup's role: submenus keep
    // the Radix `menu` contract, flat dropdowns are a `listbox`.
    const hasSubMenu = useMemo(() => hasSubMenuItems(items), [items])
    const safeItems = items ?? []
    const isItemSelected = Boolean(selected)
    const isSmallScreenWithLargeSize =
        isSmallScreen && size === SingleSelectV2Size.LG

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
        rest: buttonRest,
        prefix: 'singleselectv2',
        needsMenuId: true,
    })

    // The visible label only mounts in the container variant (and not on
    // small screens at LG). `setupAccessibility` points aria-labelledby at
    // the label id whenever a `label` prop is given, so drop that reference
    // when the element is not in the DOM: a dangling idref names nothing.
    // A consumer-provided aria-labelledby is kept as-is.
    const isLabelRendered =
        isContainer && (!isSmallScreen || size !== SingleSelectV2Size.LG)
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

    const borderConfig = getSingleSelectV2BorderRadius(
        size,
        variant,
        singleSelectGroupPosition,
        singleSelectTokens
    )

    const handleSelect = useCallback(
        (value: string) => {
            onSelect(value)
            handleOpenChange(false)
        },
        [onSelect, handleOpenChange]
    )

    const shouldEnableVirtualization =
        enableVirtualization ?? safeItems.length > 20

    useDropdownInteractionLock(!isSmallScreen && open)

    if (isSmallScreen && usePanelOnMobile) {
        return (
            <MobileSingleSelectV2
                label={label}
                subLabel={subLabel}
                hintText={hintText}
                required={required}
                helpIconText={helpIconText}
                placeholder={placeholder}
                error={error}
                size={size}
                items={safeItems}
                variant={variant}
                disabled={disabled}
                name={name}
                selected={selected}
                onSelect={handleSelect}
                open={open}
                onOpenChange={handleOpenChange}
                search={search}
                slot={slot}
                customTrigger={customTrigger}
                inline={inline}
                triggerDimensions={triggerDimensions}
                enableVirtualization={shouldEnableVirtualization}
                virtualListItemHeight={virtualListItemHeight}
                virtualListOverscan={virtualListOverscan}
                onEndReached={onEndReached}
                endReachedThreshold={endReachedThreshold}
                hasMore={hasMore}
                loadingComponent={loadingComponent}
                skeleton={skeleton}
                allowCustomValue={allowCustomValue}
                customValueLabel={customValueLabel}
                {...buttonRest}
            />
        )
    }

    return (
        <Block
            data-single-select-v2={label || 'single-select-v2'}
            data-single-select={label || 'single-select-v2'}
            data-status={disabled ? 'disabled' : 'enabled'}
            width={'auto'}
            display="flex"
            flexDirection="column"
            gap={singleSelectTokens.gap}
            maxWidth={'100%'}
        >
            {isContainer &&
                (!isSmallScreen || size !== SingleSelectV2Size.LG) && (
                    <InputLabels
                        label={label}
                        sublabel={subLabel}
                        helpIconHintText={helpIconText}
                        name={uniqueName}
                        required={required}
                        tokens={singleSelectTokens}
                        labelId={labelId}
                    />
                )}
            <Block
                display="flex"
                {...((!inline || isContainer) && {
                    height: singleSelectTokens.trigger.height[size][variant],
                    maxHeight: singleSelectTokens.trigger.height[size][variant],
                })}
            >
                <Block
                    position="relative"
                    width={triggerDimensions.width}
                    maxWidth={triggerDimensions.maxWidth}
                    display="flex"
                    alignItems="center"
                >
                    <SingleSelectV2Menu
                        skeleton={skeleton}
                        open={open}
                        onOpenChange={handleOpenChange}
                        items={safeItems}
                        selected={selected}
                        onSelect={handleSelect}
                        disabled={disabled}
                        menuDimensions={menuDimensions}
                        menuPosition={menuPosition}
                        search={search}
                        enableVirtualization={shouldEnableVirtualization}
                        virtualListItemHeight={virtualListItemHeight}
                        virtualListOverscan={virtualListOverscan}
                        onEndReached={onEndReached}
                        endReachedThreshold={endReachedThreshold}
                        hasMore={hasMore}
                        loadingComponent={loadingComponent}
                        allowCustomValue={allowCustomValue}
                        customValueLabel={customValueLabel}
                        menuId={menuId}
                        menuFooter={menuFooter}
                        ariaLabelledBy={menuAriaLabelledBy}
                        ariaLabel={
                            triggerAriaAttributes['aria-label'] as
                                | string
                                | undefined
                        }
                        size={size}
                        variant={variant}
                        trigger={
                            customTrigger || (
                                <SingleSelectV2Trigger
                                    size={size}
                                    selected={selected}
                                    label={label || ''}
                                    name={uniqueName}
                                    placeholder={placeholder}
                                    required={required || false}
                                    valueLabelMap={valueLabelMap}
                                    open={open}
                                    menuId={menuId}
                                    popupRole={hasSubMenu ? 'menu' : 'listbox'}
                                    slot={slot}
                                    variant={variant}
                                    isSmallScreenWithLargeSize={
                                        isSmallScreenWithLargeSize
                                    }
                                    isItemSelected={isItemSelected}
                                    singleSelectTokens={singleSelectTokens}
                                    inline={inline}
                                    error={error.show}
                                    disabled={disabled}
                                    triggerDimensions={triggerDimensions}
                                    singleSelectGroupPosition={
                                        singleSelectGroupPosition
                                    }
                                    borderRadius={borderConfig.borderRadius}
                                    borderRight={borderConfig.borderRight}
                                    {...triggerAriaAttributes}
                                    {...buttonRest}
                                />
                            )
                        }
                    />
                </Block>
            </Block>
            {isContainer && (
                <InputFooter
                    hintText={hintText}
                    error={error.show}
                    errorMessage={error.message}
                    tokens={singleSelectTokens}
                    hintTextId={hintTextId}
                    errorMessageId={errorMessageId}
                />
            )}
        </Block>
    )
}

SingleSelectV2.displayName = 'SingleSelectV2'

export default SingleSelectV2
