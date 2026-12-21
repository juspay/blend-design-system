import React, {
    createContext,
    useContext,
    useCallback,
    useRef,
    useLayoutEffect,
} from 'react'
import type { DirectoryMotion, SectionProps } from './types'
import { ChevronDown } from 'lucide-react'
import NavItem from './NavItem'
import Block from '../Primitives/Block/Block'
import Text from '../Text/Text'
import { styled } from 'styled-components'
import { useDirectoryAppearance } from './directoryAppearance.context'
import type { DirectoryTokenType } from './directory.tokens.types'
import { useSectionScroll } from '../../hooks/useSectionScroll'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { focusAdjacentDirectoryItem, getItemPathSegment } from './utils'
import { useMessages } from '../../i18n/useMessages'
import { DIRECTORY_MESSAGES } from '../../i18n/catalog/directory.messages'

type SectionStateContextValue = {
    sectionStates: Map<number, boolean>
    setSectionState: (index: number, isOpen: boolean) => void
}

const SectionStateContext = createContext<SectionStateContextValue | null>(null)

const useSectionState = () => {
    const context = useContext(SectionStateContext)
    return context
}

export { SectionStateContext }

const ChevronWrapper = styled(Block)<{
    $isOpen: boolean
    $tokens: DirectoryTokenType
}>`
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: auto;

    & > svg {
        width: ${({ $tokens }) =>
            $tokens.section.header.chevron.width} !important;
        height: ${({ $tokens }) =>
            $tokens.section.header.chevron.width} !important;
        transition: transform 150ms;
        transform: ${({ $isOpen }) =>
            $isOpen ? 'rotate(180deg)' : 'rotate(0)'};
    }
`

type CollapsingSectionPartProps = React.ComponentPropsWithoutRef<
    typeof Block
> & {
    collapsed: boolean
    motion: DirectoryMotion
    reducedMotion: boolean
}

/** Grid-row collapse used by width-animating rails (`collapseIconMotion`). */
const CollapsingSectionPart = ({
    collapsed,
    motion,
    reducedMotion,
    children,
    ...rest
}: CollapsingSectionPartProps) => (
    <Block
        {...rest}
        display="grid"
        gridTemplateRows={collapsed ? '0fr' : '1fr'}
        opacity={collapsed ? 0 : 1}
        transition={
            reducedMotion
                ? 'none'
                : `grid-template-rows ${motion.duration} ${motion.easing}, opacity ${motion.duration} ${motion.easing}`
        }
    >
        <Block minHeight={0} overflow="hidden">
            {children}
        </Block>
    </Block>
)

const Section = ({
    appearance,
    section,
    sectionIndex,
    onNavigateBetweenSections,
    idPrefix,
    iconOnlyMode = false,
    showHierarchyLines = false,
    hierarchyLineBorderRadius = 0,
    enableParentSelection = false,
    highlightActivePath = false,
}: SectionProps) => {
    const { m } = useMessages(DIRECTORY_MESSAGES)
    const tokens = useDirectoryAppearance()
    const reducedMotion = useReducedMotion()
    const collapseMotion = appearance?.collapseIconMotion
    const sectionStateContext = useSectionState()
    const { scrollIntoView } = useSectionScroll()

    const defaultIsOpen = section.defaultOpen !== false
    const sharedIsOpen = sectionStateContext?.sectionStates.get(sectionIndex)
    const [localIsOpen, setLocalIsOpen] = React.useState(defaultIsOpen)

    const isOpen = sharedIsOpen !== undefined ? sharedIsOpen : localIsOpen
    const previousIsOpen = useRef(isOpen)

    const setIsOpen = useCallback(
        (value: boolean) => {
            if (sectionStateContext) {
                sectionStateContext.setSectionState(sectionIndex, value)
            } else {
                setLocalIsOpen(value)
            }
        },
        [sectionIndex, sectionStateContext]
    )
    const sectionRef = useRef<HTMLDivElement>(null)
    const headerRef = useRef<HTMLDivElement>(null)
    const itemRefs = useRef<Array<React.RefObject<HTMLElement | null>>>([])

    React.useEffect(() => {
        if (section.items) {
            itemRefs.current = section.items.map(() =>
                React.createRef<HTMLElement | null>()
            )
        }
    }, [section.items])

    useLayoutEffect(() => {
        const wasCollapsed = !previousIsOpen.current
        const isExpanding = isOpen && wasCollapsed
        previousIsOpen.current = isOpen

        if (isExpanding && sectionRef.current) {
            scrollIntoView(sectionRef.current)
        }
    }, [isOpen, scrollIntoView])

    const toggleSection = () => {
        if (!iconOnlyMode) {
            setIsOpen(!isOpen)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toggleSection()
        } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            if (!isOpen) {
                setIsOpen(true)
            } else {
                const firstItem = sectionRef.current
                    ?.querySelector('ul')
                    ?.querySelector('button, a')
                if (firstItem) {
                    ;(firstItem as HTMLElement).focus()
                } else {
                    onNavigateBetweenSections('down', sectionIndex)
                }
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            onNavigateBetweenSections('up', sectionIndex)
        }
    }

    const handleItemNavigation = (direction: 'up' | 'down') => {
        const sectionList = sectionRef.current?.querySelector('ul')
        if (focusAdjacentDirectoryItem(sectionList, direction)) return
        if (direction === 'up') {
            if (headerRef.current && !iconOnlyMode) headerRef.current.focus()
            else onNavigateBetweenSections('up', sectionIndex)
        } else onNavigateBetweenSections('down', sectionIndex)
    }

    const isCollapsible = section.isCollapsible !== false
    const sectionHeader = section.label ? (
        <Block
            display="flex"
            alignItems="center"
            paddingX={tokens.section.header.padding.x}
            paddingY={tokens.section.header.padding.y}
            cursor={isCollapsible ? 'pointer' : undefined}
            ref={headerRef}
            onClick={isCollapsible ? toggleSection : undefined}
            onKeyDown={isCollapsible ? handleKeyDown : undefined}
            role={isCollapsible ? 'button' : undefined}
            tabIndex={isCollapsible ? 0 : undefined}
            aria-expanded={isCollapsible ? isOpen : undefined}
            aria-controls={
                isCollapsible && isOpen
                    ? `${idPrefix || ''}section-content-${sectionIndex}`
                    : undefined
            }
            aria-label={
                isCollapsible
                    ? `${section.label}, ${isOpen ? 'expanded' : 'collapsed'}`
                    : undefined
            }
        >
            <Text
                variant="body.sm"
                color={tokens.section.header.label.color}
                fontWeight={tokens.section.header.label.fontWeight}
                fontSize={tokens.section.header.label.fontSize}
                style={{ whiteSpace: 'nowrap' }}
            >
                {section.label.toUpperCase()}
            </Text>
            {isCollapsible && (
                <ChevronWrapper
                    $isOpen={isOpen}
                    $tokens={tokens}
                    aria-hidden="true"
                >
                    <ChevronDown color={tokens.section.header.chevron.color} />
                </ChevronWrapper>
            )}
        </Block>
    ) : null
    const collapsedSeparator =
        sectionIndex > 0 ? (
            <Block
                width="32px"
                height="1px"
                backgroundColor={tokens.section.header.label.color}
                style={{ opacity: 0.2, margin: '0 auto 8px auto' }}
                role="separator"
                aria-hidden="true"
            />
        ) : null

    return (
        <Block
            display="flex"
            flexDirection="column"
            gap={iconOnlyMode ? '8px' : tokens.section.gap}
            width="100%"
            position="relative"
            transition={
                collapseMotion && !reducedMotion
                    ? `gap ${collapseMotion.duration} ${collapseMotion.easing}`
                    : undefined
            }
            ref={sectionRef}
            data-state={isOpen ? 'open' : 'closed'}
            key={`section-${sectionIndex}`}
            data-element="sidebar-section"
            data-id={section.label || `section-${sectionIndex}`}
            data-status={isOpen ? 'expanded' : 'collapsed'}
        >
            {sectionIndex > 0 && tokens.section.separator && !iconOnlyMode && (
                <Block
                    aria-hidden="true"
                    position="absolute"
                    top={`calc(-1 * ${tokens.section.separator.offset})`}
                    left="0"
                    right="0"
                    height={tokens.section.separator.height}
                    backgroundColor={tokens.section.separator.color}
                />
            )}
            {sectionHeader &&
                (appearance?.collapseIconMotion ? (
                    <CollapsingSectionPart
                        data-directory-section-heading
                        data-state={iconOnlyMode ? 'collapsed' : 'expanded'}
                        collapsed={iconOnlyMode}
                        motion={appearance.collapseIconMotion}
                        reducedMotion={reducedMotion}
                        aria-hidden={iconOnlyMode ? true : undefined}
                        inert={iconOnlyMode ? true : undefined}
                    >
                        {sectionHeader}
                    </CollapsingSectionPart>
                ) : !iconOnlyMode ? (
                    sectionHeader
                ) : null)}

            {sectionIndex > 0 &&
                (appearance?.collapseIconMotion ? (
                    <CollapsingSectionPart
                        data-directory-rail-separator
                        data-state={iconOnlyMode ? 'visible' : 'hidden'}
                        collapsed={!iconOnlyMode}
                        motion={appearance.collapseIconMotion}
                        reducedMotion={reducedMotion}
                        aria-hidden="true"
                    >
                        {collapsedSeparator}
                    </CollapsingSectionPart>
                ) : iconOnlyMode ? (
                    collapsedSeparator
                ) : null)}

            {section.items && (isOpen || iconOnlyMode) && (
                <ul
                    style={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: tokens.section.itemList.gap,
                    }}
                    id={`${idPrefix || ''}section-content-${sectionIndex}`}
                    role="list"
                    aria-label={
                        section.label
                            ? m('directory.a11y.section', {
                                  label: String(section.label),
                              })
                            : undefined
                    }
                >
                    {section.items.map((item, itemIdx) => (
                        <NavItem
                            appearance={appearance}
                            key={itemIdx}
                            item={item}
                            index={itemIdx}
                            itemPath={getItemPathSegment(item)}
                            iconOnlyMode={iconOnlyMode}
                            showHierarchyLines={showHierarchyLines}
                            hierarchyLineBorderRadius={
                                hierarchyLineBorderRadius
                            }
                            isLast={
                                itemIdx === (section.items?.length || 0) - 1
                            }
                            enableParentSelection={enableParentSelection}
                            highlightActivePath={highlightActivePath}
                            onNavigate={handleItemNavigation}
                        />
                    ))}
                </ul>
            )}
        </Block>
    )
}

export default Section
