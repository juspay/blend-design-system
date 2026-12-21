import type { KeyboardEvent, MouseEvent } from 'react'
import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import SelectItemIndicator from '../SelectV2/SelectItemIndicator'
import Block from '../Primitives/Block/Block'
import PrimitiveText from '../Primitives/PrimitiveText/PrimitiveText'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import type { MultiSelectV2TokensType } from './multiSelectV2.tokens'
import { getSelectAllState } from './utils'

type MultiSelectV2SelectAllItemProps = {
    selected: string[]
    availableValues: string[]
    onSelectAll: (selectAll: boolean) => void
    selectAllText: string
    /**
     * Value for the `data-id` hooks only: the consumer's raw `selectAllText`,
     * else the catalog's English default. Kept separate from the displayed
     * (possibly translated) text so selectors stay stable across locales.
     */
    dataIdText?: string
    disabled?: boolean
    /**
     * Inside a dropdown (the default) the row is registered as a Radix menu
     * item, so Radix's roving focus reaches it with the arrow keys and
     * activates it with Enter/Space; it still announces itself as a
     * `checkbox`. Set false to render outside a Radix Menu.Root (e.g. an
     * always-visible list), where RadixMenu.Item has no menu context to
     * attach to: the row then owns its tab stop and key handling.
     */
    asMenuItem?: boolean
}

const MultiSelectV2SelectAllItem = ({
    selected,
    availableValues,
    onSelectAll,
    selectAllText,
    dataIdText,
    disabled,
    asMenuItem = true,
}: MultiSelectV2SelectAllItemProps) => {
    const multiSelectTokens =
        useResponsiveTokens<MultiSelectV2TokensType>('MULTI_SELECT_V2')
    const { allSelected, someSelected } = getSelectAllState(
        selected,
        availableValues
    )

    const handleClick = (e: MouseEvent) => {
        if (disabled) return
        e.preventDefault()
        e.stopPropagation()
        onSelectAll(!allSelected)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
        if (disabled) return
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        onSelectAll(!allSelected)
    }

    const checkboxState = allSelected
        ? true
        : someSelected
          ? 'indeterminate'
          : false

    const row = (
        <Block
            data-element="selectAll-checkbox"
            style={{
                paddingTop: multiSelectTokens.menu.selectAll?.paddingTop,
                paddingRight: multiSelectTokens.menu.selectAll?.paddingRight,
                paddingBottom: multiSelectTokens.menu.selectAll?.paddingBottom,
                paddingLeft: multiSelectTokens.menu.selectAll?.paddingLeft,
                userSelect: 'none',
            }}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            borderRadius={multiSelectTokens.menu.selectAll?.borderRadius}
            outline="none"
            color={
                disabled
                    ? multiSelectTokens.menu.item.optionsLabel.color.disabled
                    : selected.length === availableValues.length
                      ? multiSelectTokens.menu.item.optionsLabel.color.selected
                      : multiSelectTokens.menu.item.optionsLabel.color.default
            }
            backgroundColor={
                multiSelectTokens.menu.item.backgroundColor.default
            }
            cursor={disabled ? 'not-allowed' : 'pointer'}
            onClick={handleClick}
            // The row is the checkbox widget in both modes. In a dropdown it
            // sits outside the options-only listbox/menu wrapper, so it must
            // not claim `menuitem` (aria-required-parent); Radix's
            // `role="menuitem"` from the Item wrapper is overridden here.
            role="checkbox"
            aria-checked={
                checkboxState === 'indeterminate' ? 'mixed' : checkboxState
            }
            aria-disabled={disabled ? true : undefined}
            // The row receives keyboard focus in both modes (Radix roving
            // focus in a dropdown, its own tab stop in a list), and the
            // `outline="none"` above would otherwise leave keyboard users
            // with no visible focus at all (WCAG 2.4.7).
            _hover={{
                backgroundColor:
                    multiSelectTokens.menu.item.backgroundColor.hover,
            }}
            _focusVisible={{
                backgroundColor:
                    multiSelectTokens.menu.item.backgroundColor.focusVisible,
                outline: `2px solid ${multiSelectTokens.menu.item.optionsLabel.color.focusVisible}`,
                outlineOffset: '-2px',
            }}
            // In a dropdown Radix owns the roving tab stop and turns
            // Enter/Space into a click; only the standalone row needs its own.
            {...(!asMenuItem && {
                tabIndex: disabled ? -1 : 0,
                onKeyDown: handleKeyDown,
            })}
        >
            <PrimitiveText
                data-id={(dataIdText ?? selectAllText) || 'selectAll-checkbox'}
                fontSize={multiSelectTokens.menu.item.optionsLabel.fontSize}
                fontWeight={multiSelectTokens.menu.item.optionsLabel.fontWeight}
                color={
                    disabled
                        ? multiSelectTokens.menu.item.optionsLabel.color
                              .disabled
                        : selected.length === availableValues.length
                          ? multiSelectTokens.menu.item.optionsLabel.color
                                .selected
                          : multiSelectTokens.menu.item.optionsLabel.color
                                .default
                }
                textTransform="uppercase"
                truncate
            >
                {selectAllText}
            </PrimitiveText>

            {/* The row itself is the checkbox widget, so the indicator must
                not be a second focusable control inside it. */}
            <Block
                data-status={disabled ? 'disabled' : 'enabled'}
                data-element="checkbox"
                data-id={(dataIdText ?? selectAllText) || 'checkbox'}
                data-state={checkboxState ? 'selected' : 'not selected'}
                display="flex"
                alignItems="center"
                flexShrink={0}
            >
                <SelectItemIndicator
                    checked={checkboxState}
                    disabled={disabled}
                />
            </Block>
        </Block>
    )

    if (!asMenuItem) return row

    return (
        <RadixMenu.Item asChild data-disabled={disabled}>
            {row}
        </RadixMenu.Item>
    )
}

export default MultiSelectV2SelectAllItem
