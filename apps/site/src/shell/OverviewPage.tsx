import { useEffect } from 'react'
import { Block, Text, useBreakpoints } from '../lib/blendInternals'
import { CATALOG, CATEGORIES, type ComponentSet } from '../catalog'
import { usePalette } from '../engine/usePalette'
import { navigate } from '../lib/useRoute'
import { loadWorkbench } from './loadWorkbench'
import { SiteCard } from './SiteCard'

const INTRO: Record<ComponentSet, string> = {
    v1: 'The first generation. Each component with a V2 version links to it.',
    v2: 'The current generation, with light and dark mode. Use these for new work.',
}

export const OverviewPage = ({ set }: { set: ComponentSet }) => {
    const { text, muted } = usePalette()
    const isSmall = useBreakpoints().breakPointLabel === 'sm'
    const entries = CATALOG.filter((entry) => entry.set === set)

    // Fetched once the overview is up, so opening a component feels instant.
    useEffect(() => {
        loadWorkbench().catch(() => undefined)
    }, [])

    return (
        <Block
            display="flex"
            flexDirection="column"
            gap={40}
            padding={isSmall ? 16 : 32}
            width="100%"
            maxWidth={1120}
            marginX="auto"
            color={text}
        >
            <Block as="header" display="flex" flexDirection="column" gap={8}>
                <Text as="h1" variant="heading.xl" fontWeight={600}>
                    {`${set.toUpperCase()} components`}
                </Text>
                <Text variant="body.lg" color={muted}>
                    {`${entries.length} components. ${INTRO[set]}`}
                </Text>
            </Block>
            {CATEGORIES.map((category) => (
                <Block
                    key={category}
                    as="section"
                    aria-label={category}
                    display="flex"
                    flexDirection="column"
                    gap={16}
                >
                    <Text as="h2" variant="heading.sm" fontWeight={600}>
                        {category}
                    </Text>
                    <Block
                        display="grid"
                        gap={20}
                        style={{
                            gridTemplateColumns:
                                'repeat(auto-fill, minmax(260px, 1fr))',
                        }}
                    >
                        {entries
                            .filter((entry) => entry.category === category)
                            .map(({ name, description }) => (
                                <SiteCard
                                    key={name}
                                    interactive
                                    role="link"
                                    onClick={() => navigate(set, name)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            navigate(set, name)
                                        }
                                    }}
                                >
                                    <Block
                                        display="flex"
                                        flexDirection="column"
                                        gap={6}
                                        padding={20}
                                    >
                                        <Text
                                            variant="body.lg"
                                            fontWeight={600}
                                        >
                                            {name}
                                        </Text>
                                        <Text variant="body.md" color={muted}>
                                            {description}
                                        </Text>
                                    </Block>
                                </SiteCard>
                            ))}
                    </Block>
                </Block>
            ))}
        </Block>
    )
}
