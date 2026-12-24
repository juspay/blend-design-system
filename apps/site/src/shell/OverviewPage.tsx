import { CardV2 } from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import { CATALOG, CATEGORIES, type ComponentSet } from '../catalog'
import { usePalette } from '../engine/usePalette'
import { navigate } from '../lib/useRoute'

const INTRO: Record<ComponentSet, string> = {
    v1: 'The first generation. Each component with a V2 version links to it.',
    v2: 'The current generation, with light and dark mode. Use these for new work.',
}

export const OverviewPage = ({ set }: { set: ComponentSet }) => {
    const { text, muted } = usePalette()
    const entries = CATALOG.filter((entry) => entry.set === set)
    return (
        <Block
            display="flex"
            flexDirection="column"
            gap={40}
            padding={32}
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
                        gap={16}
                        style={{
                            gridTemplateColumns:
                                'repeat(auto-fill, minmax(260px, 1fr))',
                        }}
                    >
                        {entries
                            .filter((entry) => entry.category === category)
                            .map(({ name, description }) => (
                                <CardV2
                                    key={name}
                                    interactive
                                    role="link"
                                    title={name}
                                    description={description}
                                    onClick={() => navigate(set, name)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            navigate(set, name)
                                        }
                                    }}
                                />
                            ))}
                    </Block>
                </Block>
            ))}
        </Block>
    )
}
