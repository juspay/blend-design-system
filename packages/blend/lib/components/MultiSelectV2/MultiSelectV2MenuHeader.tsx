import React from 'react'
import Block from '../Primitives/Block/Block'
import type { MultiSelectV2TokensType } from './multiSelectV2.tokens'
import type { MultiSelectV2GroupType } from './multiSelectV2.types'
import MultiSelectV2MenuSearch from './MultiSelectV2MenuSearch'
import MultiSelectV2SelectAllItem from './MultiSelectV2SelectAllItem'
import { SELECT_MESSAGES } from '../../i18n/catalog/select.messages'
import { useMessages } from '../../i18n/useMessages'

export type MultiSelectV2MenuHeaderProps = {
    tokens: MultiSelectV2TokensType
    showSearch: boolean
    showSearchWhenEmpty?: boolean
    itemsCount: number
    searchValue: string
    searchPlaceholder?: string
    searchInputRef: React.RefObject<HTMLInputElement | null>
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    onSearchArrowKeyToFirst: () => void
    showSelectAll: boolean
    selected: string[]
    availableValues: string[]
    filteredItems: MultiSelectV2GroupType[]
    onSelectAll?: (
        selectAll: boolean,
        filteredItems: MultiSelectV2GroupType[]
    ) => void
    selectAllText?: string
    /** Stable `data-id` text for the select-all row (see `dataIdText`). */
    selectAllDataId?: string
    disabled?: boolean
}

const MultiSelectV2MenuHeader = ({
    tokens,
    showSearch,
    showSearchWhenEmpty,
    itemsCount,
    searchValue,
    searchPlaceholder,
    searchInputRef,
    onSearchChange,
    onSearchArrowKeyToFirst,
    showSelectAll,
    selected,
    availableValues,
    filteredItems,
    onSelectAll,
    selectAllText,
    selectAllDataId,
    disabled,
}: MultiSelectV2MenuHeaderProps) => {
    const { m } = useMessages(SELECT_MESSAGES)
    const header = tokens.menu?.header
    return (
        <Block
            position="sticky"
            top={0}
            left={0}
            right={0}
            zIndex={50}
            backgroundColor={
                header?.backgroundColor ?? tokens.menu.backgroundColor
            }
        >
            {showSearch && (showSearchWhenEmpty || itemsCount > 0) && (
                <MultiSelectV2MenuSearch
                    inputRef={searchInputRef}
                    value={searchValue}
                    onChange={onSearchChange}
                    placeholder={searchPlaceholder}
                    ariaLabel={searchPlaceholder ?? m('select.a11y.search')}
                    onArrowKeyToFirstOption={onSearchArrowKeyToFirst}
                />
            )}
            {showSelectAll && onSelectAll && availableValues.length > 0 && (
                <Block
                    borderBottom={header?.borderBottom}
                    paddingLeft={header?.selectAllRowPaddingLeft}
                    paddingRight={header?.selectAllRowPaddingRight}
                >
                    <MultiSelectV2SelectAllItem
                        selected={selected}
                        availableValues={availableValues}
                        onSelectAll={(selectAll) =>
                            onSelectAll?.(selectAll, filteredItems)
                        }
                        selectAllText={
                            selectAllText ?? m('select.action.select-all')
                        }
                        dataIdText={
                            selectAllDataId ??
                            SELECT_MESSAGES['select.action.select-all']
                        }
                        disabled={disabled}
                        // Stays a Radix menu item so roving focus reaches it
                        // from the options (ArrowUp from the first one) and
                        // Enter/Space activate it; Radix blocks Tab inside
                        // the popup, so a standalone tab stop here would be
                        // unreachable. The row still announces `checkbox`.
                    />
                </Block>
            )}
        </Block>
    )
}

MultiSelectV2MenuHeader.displayName = 'MultiSelectV2MenuHeader'

export default MultiSelectV2MenuHeader
