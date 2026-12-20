import { SelectItemV2 } from '../SelectV2'
import type { MultiSelectV2ItemType } from './multiSelectV2.types'
// eslint-disable-next-line import-x/no-cycle -- intentional recursion: MenuItem renders SubMenu which renders MenuItem
import MultiSelectV2SubMenu from './MultiSelectV2SubMenu'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import type { MultiSelectV2TokensType } from './multiSelectV2.tokens'

type MultiSelectV2MenuItemProps = {
    item: MultiSelectV2ItemType
    onSelect: (value: string) => void
    selected: string[]
    maxSelections?: number
    allItems?: MultiSelectV2ItemType[]
    index?: number
    focusIdentityEnabled?: boolean
    /** Virtualized rows carry their group label as a description. */
    ariaDescription?: string
    /**
     * Flat dropdowns render rows as listbox `option`s. Rows render as
     * `menuitem`s when the dropdown contains submenus (Radix sub-content
     * keeps menu semantics, and the sub-trigger announces
     * `aria-haspopup="menu"`).
     */
    asOption?: boolean
}

const MultiSelectV2MenuItem = ({
    item,
    onSelect,
    selected,
    maxSelections,
    allItems,
    index = 0,
    focusIdentityEnabled,
    ariaDescription,
    asOption = true,
}: MultiSelectV2MenuItemProps) => {
    const multiSelectTokens =
        useResponsiveTokens<MultiSelectV2TokensType>('MULTI_SELECT_V2')
    const isSelected = selected.includes(item.value)
    const isMaxReached =
        maxSelections !== undefined &&
        selected.length >= maxSelections &&
        !isSelected
    const isItemDisabled = item.disabled || isMaxReached || item.alwaysSelected

    const getSelectedPosition = ():
        | 'first'
        | 'middle'
        | 'last'
        | 'only'
        | 'none' => {
        if (!isSelected || !allItems) return 'none'
        const selectedItems = allItems.filter((listItem) =>
            selected.includes(listItem.value)
        )
        if (selectedItems.length === 1) return 'only'
        const currentIndex = selectedItems.findIndex(
            (selectedItem) => selectedItem.value === item.value
        )
        if (currentIndex === 0) return 'first'
        if (currentIndex === selectedItems.length - 1) return 'last'
        return 'middle'
    }

    if (item.subMenu) {
        return (
            <MultiSelectV2SubMenu
                item={item}
                onSelect={onSelect}
                selected={selected}
                maxSelections={maxSelections}
                focusIdentityEnabled={focusIdentityEnabled}
            />
        )
    }

    return (
        <SelectItemV2
            mode="multi"
            item={{ ...item, disabled: isItemDisabled }}
            selectedValues={selected}
            onSelect={onSelect}
            itemTokens={multiSelectTokens.menu.item}
            selectedPosition={getSelectedPosition()}
            index={index}
            role={asOption ? 'option' : 'menuitem'}
            // Within an option the checkbox is decorative — aria-selected
            // already carries the state — so no nested interactive element
            // is rendered. In menu mode the indicator matches Radix's
            // decorative ItemIndicator idiom.
            decorativeIndicator
            ariaDescription={ariaDescription}
            focusIdentityValue={focusIdentityEnabled ? item.value : undefined}
        />
    )
}

export default MultiSelectV2MenuItem
