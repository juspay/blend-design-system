import React, { forwardRef, memo, useCallback, useMemo, useState } from 'react'
import { View } from 'react-native'
import {
    SelectV2Alignment,
    SelectV2Side,
    SelectV2Variant,
    SelectV2Size,
    type SingleSelectV2TokensType,
} from '@juspay/blend-design-system/node'
import { useNativeTokens } from '../../theme/useNativeTokens'
import { BottomSheet } from '../../overlay/sheet/BottomSheet'
import { Block } from '../../primitives/Block'
import { DropdownContent, DropdownList, useDropdown } from '../shared/dropdown'
import { SearchInput } from '../SearchInput'
import { parseDimension } from '../../adapters/cssStringAdapter'
import { filterGroups } from '../shared/dropdown/dropdownFilter'
import { flattenGroups } from '../shared/dropdown/dropdownFlatten'
import { SingleSelectTrigger } from './SingleSelectTrigger'
import { webDataSet } from '../../primitives/dataSet'
import {
    getSingleSelectContentTokens,
    getSingleSelectItemTokens,
    getSingleSelectMenuWidth,
    getTriggerState,
    getValueLabelMap,
    flattenSingleSelectGroups,
    toFilterableItem,
} from './singleSelect.utils'
import type {
    SingleSelectNativeProps,
    SingleSelectRef,
} from './singleSelect.types'

const PLACEMENT_MAP: Record<SelectV2Side, 'top' | 'bottom' | 'left' | 'right'> =
    {
        [SelectV2Side.TOP]: 'top',
        [SelectV2Side.BOTTOM]: 'bottom',
        [SelectV2Side.LEFT]: 'left',
        [SelectV2Side.RIGHT]: 'right',
    }

const ALIGN_MAP: Record<SelectV2Alignment, 'start' | 'center' | 'end'> = {
    [SelectV2Alignment.START]: 'start',
    [SelectV2Alignment.CENTER]: 'center',
    [SelectV2Alignment.END]: 'end',
}

/**
 * SingleSelect — React Native implementation of web's `SingleSelectV2`.
 *
 * A trigger button opens a dropdown panel; selecting an item fires
 * `onSelect(value)` and closes the panel. Supports search, sub-menus,
 * custom triggers, error state, and mobile bottom-sheet mode.
 */
const SingleSelect = forwardRef<SingleSelectRef, SingleSelectNativeProps>(
    function SingleSelect(
        {
            label,
            subLabel,
            helpIconText,
            hintText,
            required = false,
            placeholder,
            size = SelectV2Size.MD,
            variant = SelectV2Variant.CONTAINER,
            inline = false,
            items,
            selected,
            onSelect,
            search,
            slot,
            customTrigger,
            open: openProp,
            onOpenChange,
            usePanelOnMobile = true,
            alignment = SelectV2Alignment.START,
            side = SelectV2Side.BOTTOM,
            sideOffset = 8,
            alignOffset = 0,
            menuDimensions,
            error,
            disabled = false,
            enableVirtualization = false,
            menuFooter,
            testID,
            accessibilityLabel,
            menuStyle,
        },
        ref
    ) {
        const tokens =
            useNativeTokens<SingleSelectV2TokensType>('SINGLE_SELECT_V2')
        const [searchText, setSearchText] = useState('')

        const dropdown = useDropdown({
            open: openProp,
            onOpenChange,
            placement: PLACEMENT_MAP[side],
            alignment: ALIGN_MAP[alignment],
            offset: sideOffset,
            alignOffset,
            usePanelOnMobile,
        })

        const hasError = Boolean(error?.show)
        const triggerState = getTriggerState(dropdown.open, disabled, hasError)

        const valueLabelMap = useMemo(() => getValueLabelMap(items), [items])
        const selectedLabel = valueLabelMap[selected]

        const contentTokens = useMemo(
            () => getSingleSelectContentTokens(tokens, size, variant),
            [tokens, size, variant]
        )

        const itemTokens = useMemo(
            () => getSingleSelectItemTokens(tokens),
            [tokens]
        )

        const filteredGroups = useMemo(() => {
            const enableSearch = search?.show ?? false
            if (!enableSearch || !searchText) return items
            const filterable = items.map((g) => ({
                label: g.groupLabel,
                items: g.items.map(toFilterableItem),
                showSeparator: g.showSeparator,
            }))
            const filtered = filterGroups(filterable, searchText)
            return items
                .map((originalGroup) => {
                    const match = filtered.find(
                        (fg) => fg.label === originalGroup.groupLabel
                    )
                    if (!match) return null
                    const survivingOriginals = match.items
                        .map((fi) =>
                            originalGroup.items.find(
                                (oi) => oi.label === fi.primaryText
                            )
                        )
                        .filter(Boolean)
                    if (!survivingOriginals.length) return null
                    return {
                        ...originalGroup,
                        items: survivingOriginals as typeof originalGroup.items,
                    }
                })
                .filter(Boolean) as typeof items
        }, [items, search, searchText])

        const adapterGroups = useMemo(
            () =>
                flattenSingleSelectGroups(
                    filteredGroups,
                    selected,
                    // web's data-value: only with a caller-controlled search
                    search?.searchText !== undefined
                ),
            [filteredGroups, selected, search?.searchText]
        )

        const flatRows = useMemo(
            () => flattenGroups(adapterGroups),
            [adapterGroups]
        )

        const handleItemPress = useCallback(
            (item: unknown) => {
                const ssItem = item as { value: string }
                onSelect(ssItem.value)
                dropdown.setOpen(false)
            },
            [onSelect, dropdown]
        )

        React.useEffect(() => {
            if (!dropdown.open) setSearchText('')
        }, [dropdown.open])

        const enableSearch = search?.show ?? false
        const searchPlaceholder = search?.placeholder ?? 'Search...'

        // Web SingleSelectV2's root attributes.
        const rootDataSet = webDataSet({
            singleSelectV2: label || 'single-select-v2',
            singleSelect: label || 'single-select-v2',
            status: disabled ? 'disabled' : 'enabled',
        })

        // Trigger element: custom or built-in
        const triggerElement = customTrigger ? (
            React.cloneElement(customTrigger, {
                ref: dropdown.anchorRef,
                onPress: dropdown.handleOpen,
            } as React.Attributes)
        ) : (
            <SingleSelectTrigger
                ref={dropdown.anchorRef}
                label={label}
                subLabel={subLabel}
                helpIconText={helpIconText}
                hintText={hintText}
                required={required}
                placeholder={placeholder}
                selectedLabel={selectedLabel}
                size={size}
                variant={variant}
                inline={inline}
                disabled={disabled}
                state={triggerState}
                open={dropdown.open}
                error={error}
                tokens={tokens}
                slot={slot}
                testID={testID ? `${testID}-trigger` : undefined}
                accessibilityLabel={accessibilityLabel}
                onPress={dropdown.handleOpen}
            />
        )

        const list = (
            <DropdownList
                rows={flatRows}
                itemTokens={itemTokens}
                separatorColor={String(tokens.menu.item.separator.color)}
                separatorHeight={tokens.menu.item.separator.height}
                separatorMargin={tokens.menu.item.separator.margin}
                labelColor={String(tokens.menu.groupLabel.color.default)}
                labelFontSize={tokens.menu.groupLabel.fontSize ?? 14}
                labelFontWeight={tokens.menu.groupLabel.fontWeight ?? '500'}
                labelPaddingTop={tokens.menu.groupLabel.paddingTop}
                labelPaddingBottom={tokens.menu.groupLabel.paddingBottom}
                labelPaddingHorizontal={tokens.menu.groupLabel.paddingLeft}
                onItemPress={handleItemPress}
                enableVirtualization={enableVirtualization}
                testID={testID ? `${testID}-list` : undefined}
                dataSet={{ element: 'menu-content' }}
            />
        )

        // Web SingleSelectV2Search: SearchInputV2 across the menu's top edge,
        // focused on open, labelled by its placeholder.
        const searchField = enableSearch ? (
            <SearchInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder={searchPlaceholder}
                accessibilityLabel={searchPlaceholder}
                autoFocus
                testID={testID ? `${testID}-search` : undefined}
            />
        ) : null

        const footer = menuFooter ? (
            <Block paddingTop={4}>{menuFooter}</Block>
        ) : null

        if (dropdown.shouldUseSheet) {
            return (
                <View ref={ref} testID={testID} {...rootDataSet}>
                    {triggerElement}
                    <BottomSheet
                        open={dropdown.open}
                        onClose={() => dropdown.setOpen(false)}
                        backgroundColor={contentTokens.backgroundColor}
                        topRadius={16}
                        style={menuStyle}
                        accessibilityLabel={accessibilityLabel ?? 'Select'}
                        testID={testID ? `${testID}-sheet` : undefined}
                    >
                        <Block
                            paddingTop={contentTokens.paddingTop}
                            paddingRight={contentTokens.paddingRight}
                            paddingBottom={contentTokens.paddingBottom}
                            paddingLeft={contentTokens.paddingLeft}
                        >
                            {searchField ? (
                                <Block paddingBottom={8}>{searchField}</Block>
                            ) : null}
                            {list}
                            {footer}
                        </Block>
                    </BottomSheet>
                </View>
            )
        }

        // Web SingleSelectV2Menu: the surface has no padding of its own; the
        // search spans it and the list carries the menu padding, without the
        // top one under a search.
        const surfaceTokens = {
            ...contentTokens,
            paddingTop: 0,
            paddingRight: 0,
            paddingBottom: 0,
            paddingLeft: 0,
        }
        const menuWidth = getSingleSelectMenuWidth(
            dropdown.anchorWidth,
            menuDimensions
        )
        const dimensionMaxHeight = parseDimension(
            menuDimensions?.maxHeight as string | number | undefined
        )
        const availableHeight = dropdown.position?.maxHeight
        const menuMaxHeight =
            dimensionMaxHeight === undefined
                ? undefined
                : availableHeight === undefined
                  ? dimensionMaxHeight
                  : Math.min(dimensionMaxHeight, availableHeight)

        return (
            <View ref={ref} testID={testID} {...rootDataSet}>
                {triggerElement}
                <DropdownContent
                    open={dropdown.open}
                    onClose={() => dropdown.setOpen(false)}
                    position={dropdown.position}
                    onContentLayout={dropdown.onContentLayout}
                    tokens={surfaceTokens}
                    style={[
                        menuWidth,
                        menuMaxHeight === undefined
                            ? null
                            : { maxHeight: menuMaxHeight },
                        menuStyle,
                    ]}
                    accessibilityLabel={accessibilityLabel ?? 'Select'}
                    testID={testID ? `${testID}-content` : undefined}
                    dataSet={{ dropdown: 'dropdown' }}
                >
                    {searchField}
                    <Block
                        paddingTop={enableSearch ? 0 : contentTokens.paddingTop}
                        paddingRight={contentTokens.paddingRight}
                        paddingBottom={contentTokens.paddingBottom}
                        paddingLeft={contentTokens.paddingLeft}
                        flexShrink={1}
                    >
                        {list}
                    </Block>
                    {footer}
                </DropdownContent>
            </View>
        )
    }
)

export default memo(SingleSelect)
SingleSelect.displayName = 'SingleSelect'
