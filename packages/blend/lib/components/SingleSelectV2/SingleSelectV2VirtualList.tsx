import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { styled } from 'styled-components'
import Block from '../Primitives/Block/Block'
import Text from '../Text/Text'
import type { CSSProperties } from 'react'
import { MenuItem } from './SingleSelectV2MenuItems'
import type {
    SingleSelectV2VirtualListProps,
    FlattenedItem,
} from './singleSelectV2.types'
import { getItemOrdinalIndex } from './utils'

const GroupLabel = styled(RadixMenu.Label)`
    user-select: none;
    text-transform: uppercase;
    overflow: clip;
`

const rowStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
    boxSizing: 'border-box',
}

const SingleSelectV2VirtualList = ({
    flattenedItems,
    selected,
    onSelect,
    singleSelectTokens,
    size,
    variant,
    virtualViewportHeight,
    virtualItems,
    totalSize,
    measureElement,
    loadingComponent,
    hasMore,
    virtualScrollRef,
    focusIdentityEnabled,
    asOption = true,
}: SingleSelectV2VirtualListProps) => {
    const menuGroupLabel = singleSelectTokens.menu.groupLabel
    const menuItem = singleSelectTokens.menu.item

    // Rows mount independently under virtualization, so a role="group"
    // wrapper is not expressible; options carry their group label as an
    // aria-description instead (same contract as SelectListV2Rows).
    const groupLabels = new Map<number, string>()
    flattenedItems.forEach((flatItem) => {
        if (flatItem.type === 'label' && flatItem.groupId !== undefined)
            groupLabels.set(flatItem.groupId, flatItem.label ?? '')
    })

    const renderVirtualRow = (flatItem: FlattenedItem, flatIndex: number) => {
        if (flatItem.type === 'label') {
            return (
                <Block style={rowStyle}>
                    <GroupLabel
                        aria-hidden="true"
                        style={{
                            margin: menuGroupLabel.margin,
                            paddingTop: menuGroupLabel.paddingTop,
                            paddingRight: menuGroupLabel.paddingRight,
                            paddingBottom: menuGroupLabel.paddingBottom,
                            paddingLeft: menuGroupLabel.paddingLeft,
                            width: '100%',
                        }}
                    >
                        <Text
                            fontSize={menuItem.groupLabelText.fontSize}
                            color={menuItem.groupLabelText.color.default}
                            fontWeight={menuItem.groupLabelText.fontWeight}
                        >
                            {flatItem.label}
                        </Text>
                    </GroupLabel>
                </Block>
            )
        }

        if (flatItem.type === 'separator') {
            return (
                <Block style={rowStyle}>
                    <RadixMenu.Separator asChild>
                        <Block
                            role="presentation"
                            aria-hidden="true"
                            height={menuItem.separator.height}
                            backgroundColor={menuItem.separator.color}
                            margin={menuItem.separator.margin}
                            width="100%"
                        />
                    </RadixMenu.Separator>
                </Block>
            )
        }

        if (flatItem.type === 'item' && flatItem.item) {
            const ordinalIndex = getItemOrdinalIndex(flattenedItems, flatIndex)
            return (
                <Block style={rowStyle}>
                    <Block width="100%" style={{ minWidth: 0 }}>
                        <MenuItem
                            item={flatItem.item}
                            selected={selected}
                            onSelect={onSelect}
                            singleSelectTokens={singleSelectTokens}
                            index={ordinalIndex}
                            focusIdentityEnabled={focusIdentityEnabled}
                            asOption={asOption}
                            ariaDescription={
                                flatItem.groupId !== undefined
                                    ? groupLabels.get(flatItem.groupId)
                                    : undefined
                            }
                        />
                    </Block>
                </Block>
            )
        }

        return null
    }

    return (
        <Block
            ref={virtualScrollRef}
            data-element="virtual-list"
            style={{
                paddingTop: 0,
                paddingRight:
                    singleSelectTokens.menu.padding[size][variant].right,
                paddingBottom:
                    singleSelectTokens.menu.padding[size][variant].bottom,
                paddingLeft:
                    singleSelectTokens.menu.padding[size][variant].left,
                height: virtualViewportHeight,
                overflow: 'auto',
            }}
        >
            <div
                style={{
                    height: `${totalSize}px`,
                    width: '100%',
                    position: 'relative',
                }}
            >
                {virtualItems.map((virtualItem) => (
                    <div
                        key={String(virtualItem.key)}
                        data-index={virtualItem.index}
                        ref={measureElement}
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            transform: `translateY(${virtualItem.start}px)`,
                        }}
                    >
                        {renderVirtualRow(
                            flattenedItems[virtualItem.index],
                            virtualItem.index
                        )}
                    </div>
                ))}
            </div>
            {loadingComponent && hasMore && (
                <Block
                    style={{
                        paddingTop: menuItem.paddingTop,
                        paddingRight: menuItem.paddingRight,
                        paddingBottom: menuItem.paddingBottom,
                        paddingLeft: menuItem.paddingLeft,
                    }}
                >
                    {loadingComponent}
                </Block>
            )}
        </Block>
    )
}

export default SingleSelectV2VirtualList
