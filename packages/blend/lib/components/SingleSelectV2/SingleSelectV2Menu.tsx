import { useState, useMemo, useRef, useEffect } from 'react'
import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { styled } from 'styled-components'
import { useVirtualizer } from '@tanstack/react-virtual'
import {
    SingleSelectV2Alignment,
    SingleSelectV2Side,
    SingleSelectV2Size,
    SingleSelectV2Variant,
    type SingleSelectV2MenuProps,
} from './singleSelectV2.types'
import Text from '../Text/Text'
import Block from '../Primitives/Block/Block'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import {
    usePreventParentScroll,
    useScrollLock,
    useShadowRoot,
} from '../../hooks'
import { SingleSelectV2TokensType } from './singleSelectV2.tokens'
import SingleSelectV2Skeleton from './SingleSelectV2Skeleton'
import {
    hasExactMatch as checkExactMatch,
    getFilteredItemsWithCustomValue,
    hasRenderableSelectItems,
    hasSubMenuItems,
} from '../Select/selectUtils'
import {
    flattenGroups,
    filterSingleSelectV2MenuGroups,
    getVirtualRowEstimate,
    defaultSingleSelectV2Skeleton,
    MENU_SCROLL_SELECTORS,
    DEFAULT_END_REACHED_THRESHOLD,
} from './utils'
import { menuContentAnimations } from './singleSelectV2.animations'
import SingleSelectV2Search from './SingleSelectV2Search'
import SingleSelectV2List from './SingleSelectV2List'
import SingleSelectV2VirtualList from './SingleSelectV2VirtualList'
import { SELECT_V2_MENU_Z_INDEX } from '../SelectV2/selectV2.constants'
import { useSelectV2MenuBehavior } from '../SelectV2/useSelectV2MenuBehavior'
import {
    getBaseVirtualViewportHeight,
    getAdjustedVirtualViewportHeight,
    VIRTUAL_DEFAULT_VIEWPORT,
} from '../common/virtualViewport'
import { useSelectSearchController } from '../Select/useSelectSearchController'
import SelectSearchStatus, {
    SELECT_SEARCH_STATUS_HEIGHT,
} from '../Select/SelectSearchStatus'
import { useSelectSearchFocusRecovery } from '../Select/useSelectSearchFocusRecovery'
import { SELECT_MESSAGES } from '../../i18n/catalog/select.messages'
import { COMMON_MESSAGES } from '../../i18n/catalog/common.messages'
import { useMessages } from '../../i18n/useMessages'

// Styled wrapper for the popup surface. Rendered as the `asChild` child of
// RadixMenu.Content: `role={undefined}` must be passed straight to Radix
// because styled-components drops undefined-valued props, which would let
// Radix's default `role="menu"` through.
const Content = styled(Block)`
    position: relative;
    z-index: ${SELECT_V2_MENU_Z_INDEX};
    display: flex;
    flex-direction: column;
    overflow: hidden;

    &[data-state='closed'] {
        pointer-events: none;
    }

    ${menuContentAnimations}
`

const ScrollableContent = styled(Block)`
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
    scrollbar-color: transparent transparent;
    flex-grow: 1;
    min-height: 0;

    &::-webkit-scrollbar {
        display: none;
    }
`

const MenuFooter = styled(Block)`
    flex-shrink: 0;
`

const SingleSelectV2Menu = ({
    items,
    selected,
    onSelect,
    trigger,
    menuDimensions,
    search,
    disabled,
    menuPosition,
    collisionBoundary,
    open,
    onOpenChange,
    size = SingleSelectV2Size.MD,
    variant = SingleSelectV2Variant.CONTAINER,
    enableVirtualization = false,
    virtualListItemHeight = 48,
    virtualListOverscan = 2,
    onEndReached,
    endReachedThreshold = DEFAULT_END_REACHED_THRESHOLD,
    hasMore,
    loadingComponent,
    skeleton = defaultSingleSelectV2Skeleton,
    allowCustomValue = false,
    customValueLabel: customValueLabelProp,
    menuId,
    menuFooter,
    ariaLabelledBy,
    ariaLabel,
}: SingleSelectV2MenuProps) => {
    const { m, pick } = useMessages(SELECT_MESSAGES)
    const { m: mc } = useMessages(COMMON_MESSAGES)
    const customValueLabel = pick(
        customValueLabelProp,
        'select.label.custom-value'
    )
    const singleSelectTokens =
        useResponsiveTokens<SingleSelectV2TokensType>('SINGLE_SELECT_V2')
    const { target: portalContainer } = useShadowRoot()

    const searchPlaceholder =
        search?.placeholder ?? m('select.placeholder.search')
    const maxMenuHeight = menuDimensions?.maxHeight as number | undefined
    const alignment = menuPosition?.alignment ?? SingleSelectV2Alignment.START
    const side = menuPosition?.side ?? SingleSelectV2Side.BOTTOM
    const sideOffset = menuPosition?.sideOffset ?? 8
    const alignOffset = menuPosition?.alignOffset ?? 0

    const {
        value: searchText,
        isControlled: isSearchControlled,
        isSearchEnabled,
        shouldFilterInternally,
        valueForSearchBehavior,
        dispatchUserValue,
        resetUncontrolled,
    } = useSelectSearchController({
        controlledValue: search?.searchText,
        onValueChange: search?.onSearchChange,
        explicitShow: search?.show,
        existingSurfaceDefault: false,
    })
    const searchInputRef = useRef<HTMLInputElement>(null)
    const searchContainerRef = useRef<HTMLDivElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)
    const virtualScrollRef = useRef<HTMLDivElement>(null)
    const [virtualReady, setVirtualReady] = useState(false)
    const handleSearchFocusRecovery = useSelectSearchFocusRecovery({
        enabled: isSearchControlled && isSearchEnabled,
        open,
        items,
        searchInputRef,
    })

    usePreventParentScroll(open, contentRef, [...MENU_SCROLL_SELECTORS])
    useScrollLock(open)

    const hasMatch = useMemo(
        () => checkExactMatch(valueForSearchBehavior, items),
        [valueForSearchBehavior, items]
    )

    // Computed from the raw items so the popup's role cannot flip while a
    // search narrows the rendered list: a dropdown that contains submenus
    // keeps the Radix `menu` contract, a flat one is an APG `listbox`.
    const hasSubMenu = useMemo(() => hasSubMenuItems(items), [items])

    const filteredItems = useMemo(() => {
        const base =
            shouldFilterInternally && searchText
                ? filterSingleSelectV2MenuGroups(items, searchText)
                : items
        return getFilteredItemsWithCustomValue(
            base,
            searchText,
            hasMatch,
            allowCustomValue ?? false,
            isSearchEnabled && !search?.isSearchLoading,
            customValueLabel,
            (label, value) =>
                m('select.label.custom-value-option', { label, value })
        )
    }, [
        m,
        items,
        searchText,
        allowCustomValue,
        hasMatch,
        isSearchEnabled,
        search?.isSearchLoading,
        shouldFilterInternally,
        customValueLabel,
    ])
    const hasSourceItems = isSearchControlled
        ? hasRenderableSelectItems(items)
        : items.length > 0
    const hasRenderableItems = isSearchControlled
        ? hasRenderableSelectItems(filteredItems)
        : filteredItems.length > 0

    const flattenedItems = useMemo(
        () => flattenGroups(filteredItems),
        [filteredItems]
    )
    const virtualViewportHeight = getBaseVirtualViewportHeight(maxMenuHeight)

    useEffect(() => {
        if (enableVirtualization && open && virtualScrollRef.current) {
            setVirtualReady(true)
            return
        }
        if (!open) {
            setVirtualReady(false)
        }
    }, [enableVirtualization, open])

    const virtualizer = useVirtualizer({
        count: flattenedItems.length,
        getScrollElement: () => virtualScrollRef.current,
        getItemKey: (index: number) => flattenedItems[index]?.id ?? index,
        estimateSize: (index: number) =>
            getVirtualRowEstimate(flattenedItems, index) ??
            virtualListItemHeight,
        overscan: virtualListOverscan,
        initialRect: {
            width: 0,
            height: virtualViewportHeight,
        },
        enabled:
            enableVirtualization && flattenedItems.length > 0 && virtualReady,
    })

    const { searchHeight } = useSelectV2MenuBehavior({
        open,
        enableSearch: isSearchEnabled,
        searchText,
        searchInputRef,
        searchContainerRef,
        shouldMeasureSearchHeight: true,
        refocusSearchOnTextChange: true,
        enableVirtualization,
        onVirtualizedSearchChange: () => virtualizer.scrollToIndex(0),
        virtualScrollRef,
        onEndReached,
        hasMore,
        endReachedThreshold,
    })

    const searchStatusHeight =
        isSearchEnabled && search?.isSearchLoading && hasRenderableItems
            ? SELECT_SEARCH_STATUS_HEIGHT
            : 0
    const reservedVirtualViewportHeight =
        (isSearchEnabled ? searchHeight : 0) + searchStatusHeight
    const adjustedVirtualViewportHeight =
        searchStatusHeight > 0
            ? Math.max(
                  (maxMenuHeight ?? VIRTUAL_DEFAULT_VIEWPORT) -
                      reservedVirtualViewportHeight,
                  0
              )
            : getAdjustedVirtualViewportHeight(
                  maxMenuHeight,
                  reservedVirtualViewportHeight
              )

    const handleOpenChange = (newOpen: boolean) => {
        if (disabled && newOpen) return
        if (newOpen && isSearchEnabled) resetUncontrolled()
        onOpenChange(newOpen)
    }

    const menuContent = singleSelectTokens.menu.content
    const menuItem = singleSelectTokens.menu.item

    const showEmptyState = isSearchControlled
        ? !hasRenderableItems
        : !hasSourceItems || (!hasRenderableItems && searchText.length > 0)
    const isActiveSearchLoading =
        isSearchEnabled && Boolean(search?.isSearchLoading)
    const loadingNoItems = isActiveSearchLoading && !hasRenderableItems
    const emptyMessage = !hasSourceItems
        ? mc('common.empty.no-items')
        : mc('common.empty.no-results')

    const showVirtualList =
        enableVirtualization &&
        flattenedItems.length > 0 &&
        !showEmptyState &&
        virtualReady
    const virtualItems = virtualizer.getVirtualItems()

    // The listbox/menu role lives on an inner wrapper that owns only groups
    // and options: the search box and the footer are siblings of the
    // wrapper, not children of the listbox (aria-required-children). The
    // wrapper renders in every state — skeleton, empty, loading — so the
    // trigger's `aria-controls` idref always resolves.
    const popupListProps = {
        role: hasSubMenu ? ('menu' as const) : ('listbox' as const),
        id: menuId,
        ...(ariaLabelledBy && { 'aria-labelledby': ariaLabelledBy }),
        ...(ariaLabel && { 'aria-label': ariaLabel }),
    }

    return (
        <RadixMenu.Root
            modal={false}
            open={open}
            onOpenChange={handleOpenChange}
        >
            <RadixMenu.Trigger asChild disabled={disabled}>
                {trigger}
            </RadixMenu.Trigger>
            <RadixMenu.Portal container={portalContainer ?? undefined}>
                <RadixMenu.Content
                    asChild
                    // Radix defaults the popup to role="menu" with
                    // aria-orientation; the composite role moves to the
                    // inner options-only wrapper so the search box and footer
                    // are not owned by it, and a role-less surface must not
                    // carry menu-only ARIA attributes.
                    role={undefined}
                    aria-orientation={undefined}
                    align={alignment}
                    side={side}
                    sideOffset={sideOffset}
                    alignOffset={alignOffset}
                    avoidCollisions
                    collisionBoundary={collisionBoundary}
                    onKeyDown={(e) => {
                        if (!isSearchEnabled || !searchInputRef.current) return
                        const targetIsSearch =
                            e.target === searchInputRef.current ||
                            searchInputRef.current.contains(e.target as Node)
                        if (targetIsSearch) return

                        const isTypingKey =
                            e.key.length === 1 &&
                            !e.ctrlKey &&
                            !e.metaKey &&
                            !e.altKey

                        if (e.key === 'Backspace') {
                            e.preventDefault()
                            dispatchUserValue((prev) =>
                                prev.length > 0 ? prev.slice(0, -1) : ''
                            )
                            searchInputRef.current.focus()
                            return
                        }

                        if (e.key === 'Delete') {
                            e.preventDefault()
                            searchInputRef.current.focus()
                            return
                        }

                        if (isTypingKey) {
                            searchInputRef.current.focus()
                        }
                    }}
                    onFocusCapture={handleSearchFocusRecovery}
                >
                    <Content
                        ref={contentRef}
                        data-dropdown="dropdown"
                        style={{
                            backgroundColor: menuContent.backgroundColor,
                            border: menuContent.border,
                            borderRadius: menuContent.borderRadius,
                            boxShadow: menuContent.boxShadow,
                            maxHeight: maxMenuHeight,
                            minWidth: menuDimensions?.minWidth ?? '250px',
                            width: 'max(var(--radix-dropdown-menu-trigger-width))',
                            maxWidth:
                                menuDimensions?.maxWidth ??
                                'var(--radix-dropdown-menu-trigger-width)',
                        }}
                    >
                        {skeleton.show ? (
                            <Block {...popupListProps}>
                                <SingleSelectV2Skeleton
                                    singleSelectTokens={singleSelectTokens}
                                    skeleton={skeleton}
                                />
                            </Block>
                        ) : (
                            <>
                                <SingleSelectV2Search
                                    enabled={isSearchEnabled}
                                    hasItems={
                                        isSearchControlled || items.length > 0
                                    }
                                    backgroundColor={
                                        menuContent.backgroundColor as string
                                    }
                                    searchPlaceholder={searchPlaceholder}
                                    searchText={searchText}
                                    onSearchTextChange={dispatchUserValue}
                                    searchInputRef={searchInputRef}
                                    containerRef={searchContainerRef}
                                />

                                <ScrollableContent>
                                    <SelectSearchStatus
                                        isControlled={
                                            isSearchControlled &&
                                            isSearchEnabled
                                        }
                                        isLoading={isActiveSearchLoading}
                                        isEmpty={!hasRenderableItems}
                                        emptyStateText={
                                            search?.emptyStateText ||
                                            emptyMessage
                                        }
                                    />
                                    {/* The empty message sits outside the
                                     options wrapper: a listbox may not own
                                     free text. */}
                                    {!loadingNoItems && showEmptyState && (
                                        <Block
                                            display="flex"
                                            justifyContent="center"
                                            alignItems="center"
                                            style={{
                                                paddingTop: menuItem.paddingTop,
                                                paddingRight:
                                                    menuItem.paddingRight,
                                                paddingBottom:
                                                    menuItem.paddingBottom,
                                                paddingLeft:
                                                    menuItem.paddingLeft,
                                            }}
                                        >
                                            <Text
                                                variant="body.md"
                                                fontSize={
                                                    menuItem.groupLabelText
                                                        .fontSize
                                                }
                                                fontWeight={
                                                    menuItem.groupLabelText
                                                        .fontWeight
                                                }
                                                color={
                                                    menuItem.groupLabelText
                                                        .color.default
                                                }
                                                textAlign="center"
                                            >
                                                {search?.emptyStateText ||
                                                    emptyMessage}
                                            </Text>
                                        </Block>
                                    )}
                                    <Block {...popupListProps}>
                                        {!loadingNoItems &&
                                            !showEmptyState &&
                                            (showVirtualList ? (
                                                <SingleSelectV2VirtualList
                                                    flattenedItems={
                                                        flattenedItems
                                                    }
                                                    selected={selected}
                                                    onSelect={onSelect}
                                                    singleSelectTokens={
                                                        singleSelectTokens
                                                    }
                                                    size={size}
                                                    variant={variant}
                                                    virtualViewportHeight={
                                                        adjustedVirtualViewportHeight
                                                    }
                                                    virtualItems={virtualItems}
                                                    totalSize={virtualizer.getTotalSize()}
                                                    measureElement={
                                                        virtualizer.measureElement
                                                    }
                                                    loadingComponent={
                                                        loadingComponent
                                                    }
                                                    hasMore={hasMore}
                                                    virtualScrollRef={
                                                        virtualScrollRef
                                                    }
                                                    focusIdentityEnabled={
                                                        isSearchControlled
                                                    }
                                                    asOption={!hasSubMenu}
                                                />
                                            ) : (
                                                <SingleSelectV2List
                                                    filteredItems={
                                                        filteredItems
                                                    }
                                                    selected={selected}
                                                    onSelect={onSelect}
                                                    singleSelectTokens={
                                                        singleSelectTokens
                                                    }
                                                    size={size}
                                                    variant={variant}
                                                    enableSearch={
                                                        isSearchEnabled
                                                    }
                                                    focusIdentityEnabled={
                                                        isSearchControlled
                                                    }
                                                    asOption={!hasSubMenu}
                                                />
                                            ))}
                                    </Block>
                                </ScrollableContent>
                                {menuFooter && (
                                    <MenuFooter>{menuFooter}</MenuFooter>
                                )}
                            </>
                        )}
                    </Content>
                </RadixMenu.Content>
            </RadixMenu.Portal>
        </RadixMenu.Root>
    )
}

SingleSelectV2Menu.displayName = 'SingleSelectV2Menu'

export default SingleSelectV2Menu
