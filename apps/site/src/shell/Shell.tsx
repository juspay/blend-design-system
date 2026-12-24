import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
    Bell,
    CalendarDays,
    Compass,
    House,
    LayoutList,
    ListChecks,
    MousePointerClick,
    PanelsTopLeft,
    TextCursorInput,
    type LucideIcon,
} from 'lucide-react'
import { SearchInputV2, SidebarV3 } from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import { CATEGORIES, searchEntries, toHref, type Category } from '../catalog'
import { usePalette } from '../engine/usePalette'
import { navigate, type Route } from '../lib/useRoute'
import { TopStrip } from './TopStrip'

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
    Actions: MousePointerClick,
    Inputs: TextCursorInput,
    Selection: ListChecks,
    'Date and time': CalendarDays,
    Navigation: Compass,
    Overlays: PanelsTopLeft,
    Feedback: Bell,
    'Data display': LayoutList,
}

const OVERVIEW_ID = 'overview'

export const Shell = ({
    route,
    children,
}: {
    route: Route
    children: ReactNode
}) => {
    const { set, name, isUnknown } = route
    const { muted } = usePalette()
    const [isExpanded, setIsExpanded] = useState(true)
    const [query, setQuery] = useState('')
    const searchRef = useRef<HTMLInputElement>(null)

    const matches = useMemo(() => searchEntries(set, query), [set, query])

    const navigation = useMemo(
        () => [
            {
                items: [
                    {
                        id: OVERVIEW_ID,
                        label: 'Overview',
                        leftSlot: <House size={16} />,
                        href: toHref(set),
                        onClick: () => navigate(set),
                        showOnMobile: true,
                    },
                ],
            },
            ...CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICONS[category]
                return {
                    label: category,
                    isCollapsible: false,
                    items: matches
                        .filter((entry) => entry.category === category)
                        .map((entry) => ({
                            id: entry.name,
                            label: entry.name,
                            leftSlot: <Icon size={16} />,
                            href: toHref(set, entry.name),
                            onClick: () => navigate(set, entry.name),
                            showOnMobile: true,
                        })),
                }
            }).filter((section) => section.items.length > 0),
        ],
        [matches, set]
    )

    useEffect(() => {
        const focusSearch = (event: KeyboardEvent) => {
            const isShortcut =
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'k'
            if (!isShortcut) return
            event.preventDefault()
            event.stopPropagation()
            if (isExpanded) {
                searchRef.current?.focus()
                return
            }
            // Collapsed, the only field is in the hover panel, which is hidden.
            setIsExpanded(true)
            requestAnimationFrame(() => searchRef.current?.focus())
        }
        // Capture, because the JSON editors use the same keys and would win.
        window.addEventListener('keydown', focusSearch, true)
        return () => window.removeEventListener('keydown', focusSearch, true)
    }, [isExpanded])

    useEffect(() => {
        document.title = name ? `${name} | Blend` : 'Blend Playground'
        document
            .querySelector('[data-main-content]')
            ?.scrollTo({ top: 0, behavior: 'instant' })
        document
            .querySelector(`nav a[href="${toHref(set, name)}"]`)
            ?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }, [set, name])

    return (
        <SidebarV3
            enableIntermediateState
            topStrip={<TopStrip route={route} />}
            topStripLabel="Site controls"
            data={navigation}
            activeItem={isUnknown ? null : (name ?? OVERVIEW_ID)}
            isExpanded={isExpanded}
            onExpandedChange={setIsExpanded}
            sidebarTopSlot={
                <Text variant="body.md" fontWeight={600}>
                    Components
                </Text>
            }
            sidebarSearch={
                <Block display="flex" flexDirection="column" gap={8}>
                    <SearchInputV2
                        ref={searchRef}
                        aria-label={`Search ${set.toUpperCase()} components`}
                        placeholder="Search components"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        allowClear
                        onClear={() => setQuery('')}
                        rightSlot={
                            query ? undefined : (
                                <Text
                                    as="span"
                                    variant="body.xs"
                                    color={muted}
                                    aria-hidden="true"
                                >
                                    ⌘K
                                </Text>
                            )
                        }
                    />
                    {matches.length === 0 && (
                        <Block role="status">
                            <Text variant="body.sm" color={muted}>
                                {`No ${set.toUpperCase()} component matches “${query}”.`}
                            </Text>
                        </Block>
                    )}
                </Block>
            }
        >
            {children}
        </SidebarV3>
    )
}
