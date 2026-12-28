import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { FocusEvent } from 'react'
import Block from '../Primitives/Block/Block'
import InputLabels from '../Inputs/utils/InputLabels/InputLabels'
import { ButtonV2, ButtonV2Size, ButtonV2SubType } from '../ButtonV2'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import {
    SelectV2Size,
    SelectV2Variant,
} from '../SelectV2/selectV2.shared.types'
import type { MultiSelectV2TokensType } from '../MultiSelectV2/multiSelectV2.tokens.types'
import MultiSelectV2SelectAllItem from '../MultiSelectV2/MultiSelectV2SelectAllItem'
import MultiSelectV2Skeleton from '../MultiSelectV2/MultiSelectV2Skeleton'
import { filterMultiSelectV2MenuGroups } from '../MultiSelectV2/utils'
import { setupAccessibility } from '../SingleSelectV2/utils'
import {
    getFilteredItemsWithCustomValue,
    hasExactMatch,
    hasRenderableSelectItems,
} from '../Select/selectUtils'
import { useSelectSearchController } from '../Select/useSelectSearchController'
import {
    clampScopeToMaxSelections,
    getNextSelectionAfterToggle,
    getNextSelectionForScope,
    isBlockedByMaxSelections,
} from '../shared/multiSelectSelection'
import type { VirtualListRef } from '../VirtualList/types'
import { getBaseVirtualViewportHeight } from '../common/virtualViewport'
import type {
    MultiSelectListV2Props,
    SelectListV2ChromeTokens,
    SelectListV2ItemType,
} from './selectListV2.types'
import SelectListV2Rows from './SelectListV2Rows'
import SelectListV2Surface from './SelectListV2Surface'
import { useSelectListNavigation } from './useSelectListNavigation'
import {
    countSelectListV2Options,
    flattenSelectListV2Groups,
    SELECT_LIST_V2_VIRTUALIZE_HINT,
    getSelectListV2AvailableValues,
    getSelectListV2FocusTargets,
    warnOnce,
} from './utils'
import { SELECT_MESSAGES } from '../../i18n/catalog/select.messages'
import { COMMON_MESSAGES } from '../../i18n/catalog/common.messages'
import { useMessages } from '../../i18n/useMessages'

/**
 * Always-visible multi-select list with APG listbox semantics.
 *
 * Same item model, grouping, search, select-all and max-selection contract as
 * `MultiSelectV2`, rendered inline instead of behind a trigger and popover.
 */
const MultiSelectListV2 = ({
    items,
    selectedValues,
    onChange,
    onSelectionChange,
    label,
    name,
    disabled = false,
    size = SelectV2Size.MD,
    variant = SelectV2Variant.CONTAINER,
    search,
    maxHeight,
    enableVirtualization,
    virtualListItemHeight = 58,
    virtualListOverscan = 5,
    onEndReached,
    endReachedThreshold,
    hasMore,
    isLoadingMore = false,
    loadingComponent,
    skeleton,
    allowCustomValue = false,
    customValueLabel: customValueLabelProp,
    enableSelectAll = false,
    selectAllText: selectAllTextProp,
    showClearAll = false,
    clearAllText: clearAllTextProp,
    onClearAll,
    maxSelections,
    'aria-label': ariaLabel,
}: MultiSelectListV2Props) => {
    const { m, pick } = useMessages(SELECT_MESSAGES)
    const { m: mc } = useMessages(COMMON_MESSAGES)
    const customValueLabel = pick(
        customValueLabelProp,
        'select.label.custom-value'
    )
    const selectAllText = pick(selectAllTextProp, 'select.action.select-all')
    const clearAllText = pick(clearAllTextProp, 'select.action.clear-all')
    const tokens =
        useResponsiveTokens<MultiSelectV2TokensType>('MULTI_SELECT_V2')

    const generatedId = useId()
    const { uniqueName, labelId } = setupAccessibility({
        name,
        generatedId,
        label,
        prefix: 'multiselectlistv2',
    })
    const listId = `${uniqueName}-list`

    if (!label && !ariaLabel) {
        warnOnce(
            'multiselectlistv2-unnamed',
            '[Blend] MultiSelectListV2 has neither `label` nor `aria-label`, so its listbox is unnamed. Provide one.'
        )
    }

    const {
        value: searchText,
        isControlled: isSearchControlled,
        isSearchEnabled,
        shouldFilterInternally,
        valueForSearchBehavior,
        dispatchUserValue,
    } = useSelectSearchController({
        controlledValue: search?.searchText,
        onValueChange: search?.onSearchChange,
        explicitShow: search?.show,
        existingSurfaceDefault: false,
    })
    const searchInputRef = useRef<HTMLInputElement>(null)
    const virtualListRef = useRef<VirtualListRef>(null)
    const listboxRef = useRef<HTMLDivElement>(null)
    const previousSearchTextRef = useRef(searchText)

    const hasMatch = useMemo(
        () => hasExactMatch(valueForSearchBehavior, items),
        [valueForSearchBehavior, items]
    )

    const filteredItems = useMemo(() => {
        const base =
            shouldFilterInternally && searchText
                ? filterMultiSelectV2MenuGroups(items, searchText)
                : items
        return getFilteredItemsWithCustomValue(
            base,
            searchText,
            hasMatch,
            allowCustomValue,
            isSearchEnabled && !search?.isSearchLoading,
            customValueLabel,
            (label, value) =>
                m('select.label.custom-value-option', { label, value })
        )
    }, [
        m,
        items,
        searchText,
        shouldFilterInternally,
        hasMatch,
        allowCustomValue,
        isSearchEnabled,
        search?.isSearchLoading,
        customValueLabel,
    ])

    const rows = useMemo(
        () => flattenSelectListV2Groups(filteredItems),
        [filteredItems]
    )
    const optionCount = useMemo(() => countSelectListV2Options(rows), [rows])
    const shouldVirtualize =
        enableVirtualization ?? optionCount > SELECT_LIST_V2_VIRTUALIZE_HINT
    const effectiveMaxHeight = maxHeight ?? 320

    useEffect(() => {
        if (shouldVirtualize && previousSearchTextRef.current !== searchText) {
            virtualListRef.current?.scrollTo(0)
        }
        previousSearchTextRef.current = searchText
    }, [shouldVirtualize, searchText])

    if (
        enableVirtualization === false &&
        optionCount > SELECT_LIST_V2_VIRTUALIZE_HINT
    ) {
        warnOnce(
            'multiselectlistv2-unvirtualized',
            `[Blend] MultiSelectListV2 is rendering ${optionCount} options without enableVirtualization. ` +
                'Every row mounts its own ResizeObserver, so lists this long will stutter. ' +
                'Set enableVirtualization and a maxHeight.'
        )
    }

    const isItemDisabled = useCallback(
        (item: SelectListV2ItemType) => {
            if (disabled || item.disabled || item.alwaysSelected) return true
            return isBlockedByMaxSelections(
                selectedValues,
                item.value,
                maxSelections
            )
        },
        [disabled, maxSelections, selectedValues]
    )

    const focusTargets = useMemo(
        () =>
            getSelectListV2FocusTargets(rows, (row) =>
                isItemDisabled(row.item)
            ),
        [rows, isItemDisabled]
    )

    const handleToggle = useCallback(
        (value: string) => {
            // Disabling the row is not enough on its own: the cap must also be
            // enforced here, or a programmatic/synthetic gesture slips past it.
            if (isBlockedByMaxSelections(selectedValues, value, maxSelections))
                return
            const nextSelection = getNextSelectionAfterToggle(
                selectedValues,
                value
            )
            onChange?.(value)
            onSelectionChange?.(nextSelection)
        },
        [maxSelections, onChange, onSelectionChange, selectedValues]
    )

    // Controlled search hands the caller ownership of `items`, so select-all
    // covers everything provided rather than a locally filtered subset.
    const selectAllScope = isSearchControlled ? items : filteredItems
    const availableValues = useMemo(
        () => getSelectListV2AvailableValues(selectAllScope),
        [selectAllScope]
    )

    const handleSelectAll = useCallback(
        (selectAll: boolean) => {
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
            onSelectionChange?.(nextSelection)
        },
        [availableValues, maxSelections, onSelectionChange, selectedValues]
    )

    const handleClearAll = useCallback(() => {
        if (onClearAll) {
            onClearAll()
            return
        }
        onSelectionChange?.([])
    }, [onClearAll, onSelectionChange])

    const handleTypeahead = useCallback(
        (key: string) => {
            searchInputRef.current?.focus()
            dispatchUserValue((previous) => previous + key)
        },
        [dispatchUserValue]
    )

    const {
        activeItemIndex,
        activateItem,
        scrollActiveIntoView,
        getItemRef,
        handleKeyDown,
        focusFirstItem,
    } = useSelectListNavigation({
        targets: focusTargets,
        virtualListRef: shouldVirtualize ? virtualListRef : undefined,
        onTypeahead: isSearchEnabled ? handleTypeahead : undefined,
        onActivate: handleToggle,
        containerRef: listboxRef,
        selectedValues,
    })

    const [isListboxFocused, setIsListboxFocused] = useState(false)
    // The active row is only highlighted while the listbox holds focus, so a
    // dormant list does not look half-focused on first paint.
    const highlightActive = isListboxFocused && activeItemIndex >= 0
    // aria-activedescendant is only meaningful on the focused element, and
    // under virtualization the active row is only guaranteed to be mounted
    // once focus has brought it into view (handleListboxFocus).
    const activeOptionId =
        isListboxFocused && activeItemIndex >= 0
            ? `${listId}-option-${activeItemIndex}`
            : undefined

    const handleListboxFocus = useCallback(
        (e: FocusEvent<HTMLElement>) => {
            setIsListboxFocused(true)
            // Only when the listbox itself takes focus (Tab, or the hand-off
            // after a click): a row receiving focus on mousedown must not
            // scroll the list out from under the pointer before its click.
            if (e.target === e.currentTarget) scrollActiveIntoView()
        },
        [scrollActiveIntoView]
    )

    // Mouse interaction must land DOM focus somewhere; without this, the click
    // leaves it on document.body and the next arrow key goes nowhere.
    const handleRowActivated = useCallback(
        (itemIndex: number) => {
            activateItem(itemIndex)
            listboxRef.current?.focus()
        },
        [activateItem]
    )

    const chrome: SelectListV2ChromeTokens = useMemo(
        () => ({
            itemTokens: tokens.menu.item,
            groupLabel: {
                fontSize: tokens.menu.item.optionsLabel.fontSize,
                fontWeight: tokens.menu.item.optionsLabel.fontWeight,
                color: tokens.menu.item.optionsLabel.color.default,
                paddingTop: tokens.menu.item.optionsLabel.paddingTop,
                paddingRight: tokens.menu.item.optionsLabel.paddingRight,
                paddingBottom: tokens.menu.item.optionsLabel.paddingBottom,
                paddingLeft: tokens.menu.item.optionsLabel.paddingLeft,
            },
            separator: tokens.menu.item.seperator,
            listPadding: tokens.menu.padding[size][variant],
            emptyStateColor: tokens.menu.item.optionsLabel.color.default,
            gap: tokens.gap,
        }),
        [tokens, size, variant]
    )

    const hasSourceItems = isSearchControlled
        ? hasRenderableSelectItems(items)
        : items.length > 0
    const isEmpty = isSearchControlled
        ? !hasRenderableSelectItems(filteredItems)
        : filteredItems.length === 0
    const emptyStateText =
        search?.emptyStateText ||
        (!hasSourceItems
            ? mc('common.empty.no-items')
            : mc('common.empty.no-results'))

    const virtualization = shouldVirtualize
        ? {
              height: getBaseVirtualViewportHeight(effectiveMaxHeight),
              itemHeight: virtualListItemHeight,
              overscan: virtualListOverscan,
              listRef: virtualListRef,
              onEndReached,
              endReachedThreshold,
              hasMore,
              isLoadingMore,
              paginationKey: `${searchText}:${rows.length}`,
          }
        : undefined

    const showSelectAllRow = enableSelectAll && availableValues.length > 0
    const selectAllDisabled =
        disabled ||
        (maxSelections !== undefined &&
            selectedValues.length >= maxSelections &&
            availableValues.some((value) => !selectedValues.includes(value)))
    const header =
        showSelectAllRow || showClearAll ? (
            <Block
                display="flex"
                flexDirection="column"
                borderBottom={tokens.menu.header?.borderBottom}
                paddingLeft={tokens.menu.header?.selectAllRowPaddingLeft}
                paddingRight={tokens.menu.header?.selectAllRowPaddingRight}
            >
                {showSelectAllRow && (
                    <MultiSelectV2SelectAllItem
                        selected={selectedValues}
                        availableValues={availableValues}
                        onSelectAll={handleSelectAll}
                        selectAllText={selectAllText}
                        dataIdText={
                            selectAllTextProp ??
                            SELECT_MESSAGES['select.action.select-all']
                        }
                        disabled={selectAllDisabled}
                        asMenuItem={false}
                    />
                )}
                {showClearAll && (
                    <Block display="flex" justifyContent="flex-end">
                        <ButtonV2
                            type="button"
                            text={clearAllText}
                            size={ButtonV2Size.SMALL}
                            subType={ButtonV2SubType.INLINE}
                            disabled={disabled || selectedValues.length === 0}
                            onClick={handleClearAll}
                        />
                    </Block>
                )}
            </Block>
        ) : undefined

    return (
        <Block
            data-select-list="multi"
            data-status={disabled ? 'disabled' : 'enabled'}
            display="flex"
            flexDirection="column"
            width="100%"
            minWidth={0}
            gap={tokens.gap}
        >
            {label && (
                <InputLabels label={label} labelId={labelId} tokens={tokens} />
            )}

            <SelectListV2Surface
                listId={listId}
                multiSelectable
                ariaLabelledBy={label ? labelId : undefined}
                ariaLabel={label ? undefined : ariaLabel}
                chrome={chrome}
                listboxRef={listboxRef}
                activeDescendantId={activeOptionId}
                onListboxFocus={handleListboxFocus}
                onListboxBlur={() => setIsListboxFocused(false)}
                showSearch={isSearchEnabled}
                searchPlaceholder={
                    search?.placeholder ?? m('select.placeholder.search')
                }
                searchValue={searchText}
                searchInputRef={searchInputRef}
                onSearchChange={dispatchUserValue}
                onSearchArrowDown={focusFirstItem}
                isSearchControlled={isSearchControlled}
                isSearchLoading={Boolean(
                    isSearchEnabled && search?.isSearchLoading
                )}
                isEmpty={isEmpty}
                emptyStateText={emptyStateText}
                disabled={disabled}
                skeleton={
                    skeleton?.show ? (
                        <MultiSelectV2Skeleton
                            multiSelectTokens={tokens}
                            skeleton={skeleton}
                        />
                    ) : undefined
                }
                header={header}
                maxHeight={virtualization ? undefined : effectiveMaxHeight}
                onListKeyDown={handleKeyDown}
                paginationKey={`${searchText}:${rows.length}`}
                isLoadingMore={isLoadingMore}
                {...(virtualization
                    ? {}
                    : {
                          onEndReached,
                          endReachedThreshold,
                          hasMore,
                          isLoadingMore,
                          loadingComponent,
                      })}
            >
                <SelectListV2Rows
                    listId={listId}
                    rows={rows}
                    chrome={chrome}
                    mode="multi"
                    selectedValues={selectedValues}
                    onToggle={handleToggle}
                    onRowActivated={handleRowActivated}
                    isItemDisabled={isItemDisabled}
                    activeItemIndex={activeItemIndex}
                    highlightActive={highlightActive}
                    getItemRef={getItemRef}
                    optionCount={optionCount}
                    virtualization={virtualization}
                    loadingComponent={loadingComponent}
                />
            </SelectListV2Surface>
        </Block>
    )
}

MultiSelectListV2.displayName = 'MultiSelectListV2'

export default MultiSelectListV2
