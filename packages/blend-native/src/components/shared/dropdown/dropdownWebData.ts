import type { DropdownItemWebData } from './dropdown.types'

/*
 * The `data-*` attributes web Blend puts on dropdown rows, built per
 * component so `DropdownItem` renders the same selectors on
 * react-native-web: SelectItemV2's for SingleSelect/MultiSelect rows and
 * MenuV2Item's / MenuV2SubMenu's for Menu rows.
 */

/**
 * Web SelectItemV2's `data-*` attributes for a select row (`index` counts
 * items across groups, as web's `getMenuItemIndex` does). Single mode adds
 * the selected checkmark; multi mode's checkbox brings its own.
 * `withValue`: web sets `data-value` (its focusIdentityValue) only while the
 * caller controls the search text (`search.searchText`).
 */
export function selectItemWebData(
    item: {
        label: string
        value: string
        subLabel?: string
        disabled?: boolean
    },
    index: number,
    isSelected: boolean,
    mode: 'single' | 'multi',
    withValue = false
): DropdownItemWebData {
    const element = mode === 'multi' ? 'select-item-v2-multi' : 'select-item'
    return {
        item: {
            numeric: index + 1,
            state: isSelected ? 'selected' : 'not selected',
            element,
            id: item.label || element,
            value: withValue ? item.value : undefined,
        },
        leadingSlot: { element: 'icon' },
        label: {
            element: 'select-item-label',
            id: item.label || 'select-item-label',
        },
        text: { text: item.label, truncate: 'true' },
        checkmark:
            mode === 'single'
                ? {
                      element: 'checkbox',
                      id: item.value || 'checkbox',
                      state: 'selected',
                      status: item.disabled ? 'disabled' : 'enabled',
                  }
                : undefined,
        subLabel: {
            element: 'select-item-sublabel',
            id: item.subLabel || 'select-item-sublabel',
        },
        subText: { truncate: 'true' },
    }
}

/**
 * Web MenuV2Item's attributes (MenuV2SubMenu's for an item with a sub-menu).
 * `indexInGroup` restarts in each group, as web's `itemIndex` does.
 */
export function menuItemWebData(
    item: {
        id?: string
        label: { text: string }
        subLabel?: string
        disabled?: boolean
        selected?: boolean
        subMenu?: unknown[]
    },
    indexInGroup: number
): DropdownItemWebData {
    const rowAttributes = {
        element: 'menu-item',
        id: item.id ?? `menu-item-${indexInGroup}`,
        status: item.disabled ? 'disabled' : 'enabled',
        numeric: indexInGroup + 1,
    }
    if (item.subMenu && item.subMenu.length > 0) {
        return {
            item: rowAttributes,
            leadingSlot: { element: 'left-slot' },
            chevron: { element: 'chevron-icon' },
        }
    }
    return {
        item: {
            ...rowAttributes,
            state: item.selected ? 'selected' : undefined,
        },
        leadingSlot: { element: 'icon' },
        label: {
            element: 'select-item-label',
            id: item.id ?? `menu-item-${indexInGroup}-select-label`,
        },
        text: { text: item.label.text },
        checkmark: { element: 'menu-item-checkmark' },
        checkmarkPosition: true,
        subLabel: {
            element: 'select-item-sublabel',
            id: item.subLabel ?? 'select-item-sublabel',
        },
    }
}
