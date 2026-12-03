'use client'

import { useRef } from 'react'
import type { DirectoryProps } from './types'
import Section from './Section'
import VirtualizedDirectory from './VirtualizedDirectory'
import {
    countDirectoryItems,
    DEFAULT_END_REACHED_THRESHOLD,
    normalizeDirectoryData,
    useDirectoryEndReached,
} from './utils'
import { ActiveItemProvider, ExpandedItemsProvider } from './NavItem'
import { useDirectoryAppearance } from './directoryAppearance.context'
import { useMessages } from '../../i18n/useMessages'
import { DIRECTORY_MESSAGES } from '../../i18n/catalog/directory.messages'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import Block from '../Primitives/Block/Block'

const Directory = ({
    appearance,
    ariaLabel,
    directoryData: directoryDataProp,
    idPrefix,
    activeItem,
    onActiveItemChange,
    defaultActiveItem,
    iconOnlyMode = false,
    showHierarchyLines = false,
    hierarchyLineBorderRadius = 0,
    expandedItems,
    defaultExpandedItems,
    onExpandedItemsChange,
    onItemExpand,
    onEndReached,
    endReachedThreshold = DEFAULT_END_REACHED_THRESHOLD,
    enableParentSelection = false,
    highlightActivePath = false,
    enableVirtualization = false,
    virtualization,
}: DirectoryProps) => {
    const { m } = useMessages(DIRECTORY_MESSAGES)
    const directoryData = normalizeDirectoryData(directoryDataProp)
    const scrollRef = useRef<HTMLDivElement | null>(null)

    const tokens = useDirectoryAppearance()
    const reducedMotion = useReducedMotion()
    const collapseMotion = appearance?.collapseIconMotion
    const navigateBetweenSections = (
        direction: 'up' | 'down',
        currentIndex: number
    ) => {
        const sections = scrollRef.current?.querySelectorAll<HTMLElement>(
            ':scope > [data-element="sidebar-section"]'
        )
        if (!sections) return

        const step = direction === 'up' ? -1 : 1
        for (
            let index = currentIndex + step;
            index >= 0 && index < sections.length;
            index += step
        ) {
            const target = Array.from(
                sections[index].querySelectorAll<HTMLElement>(
                    '[role="button"], [data-element="sidebar-sub-section"]'
                )
            ).find(
                (element) =>
                    !element.closest('[inert]') &&
                    element.getAttribute('tabindex') !== '-1'
            )
            if (target) {
                target.focus()
                return
            }
        }
    }

    useDirectoryEndReached({
        scrollRef,
        onEndReached:
            enableVirtualization && !iconOnlyMode ? undefined : onEndReached,
        threshold: endReachedThreshold,
        contentKey: countDirectoryItems(directoryData),
    })

    if (enableVirtualization && !iconOnlyMode) {
        return (
            <VirtualizedDirectory
                appearance={appearance}
                ariaLabel={ariaLabel}
                directoryData={directoryData}
                idPrefix={idPrefix}
                activeItem={activeItem}
                onActiveItemChange={onActiveItemChange}
                defaultActiveItem={defaultActiveItem}
                showHierarchyLines={showHierarchyLines}
                hierarchyLineBorderRadius={hierarchyLineBorderRadius}
                expandedItems={expandedItems}
                defaultExpandedItems={defaultExpandedItems}
                onExpandedItemsChange={onExpandedItemsChange}
                onItemExpand={onItemExpand}
                onEndReached={onEndReached}
                endReachedThreshold={endReachedThreshold}
                enableParentSelection={enableParentSelection}
                highlightActivePath={highlightActivePath}
                enableVirtualization={enableVirtualization}
                virtualization={virtualization}
            />
        )
    }

    return (
        <ActiveItemProvider
            activeItem={activeItem}
            onActiveItemChange={onActiveItemChange}
            defaultActiveItem={defaultActiveItem}
        >
            <ExpandedItemsProvider
                expandedItems={expandedItems}
                defaultExpandedItems={defaultExpandedItems}
                onExpandedItemsChange={onExpandedItemsChange}
                onItemExpand={onItemExpand}
            >
                <Block
                    ref={scrollRef}
                    as="nav"
                    width="100%"
                    height="100%"
                    flexGrow={1}
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    overflow="auto"
                    aria-label={ariaLabel ?? m('directory.a11y.navigation')}
                    gap={iconOnlyMode ? '8px' : tokens.gap}
                    paddingX={iconOnlyMode ? '12px' : tokens.paddingX}
                    paddingY={tokens.paddingY}
                    transition={
                        collapseMotion && !reducedMotion
                            ? `gap ${collapseMotion.duration} ${collapseMotion.easing}`
                            : undefined
                    }
                >
                    {directoryData.map((section, sectionIndex) => (
                        <Section
                            appearance={appearance}
                            key={sectionIndex}
                            section={section}
                            sectionIndex={sectionIndex}
                            idPrefix={idPrefix}
                            iconOnlyMode={iconOnlyMode}
                            showHierarchyLines={showHierarchyLines}
                            hierarchyLineBorderRadius={
                                hierarchyLineBorderRadius
                            }
                            enableParentSelection={enableParentSelection}
                            highlightActivePath={highlightActivePath}
                            onNavigateBetweenSections={navigateBetweenSections}
                        />
                    ))}
                </Block>
            </ExpandedItemsProvider>
        </ActiveItemProvider>
    )
}

Directory.displayName = 'Directory'

export default Directory
