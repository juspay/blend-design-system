import { Suspense } from 'react'
import {
    BreadcrumbV2,
    ButtonV2,
    ButtonV2Size,
    ButtonV2Type,
    EmptyState,
    Skeleton,
    TagV2,
    TagV2Color,
    TagV2Size,
    TagV2Type,
} from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import { useBreakpoints } from '../../../../packages/blend/lib/hooks/useBreakPoints'
import { loadPlayground, otherSet, toHref, type CatalogEntry } from '../catalog'
import { usePalette } from '../engine/usePalette'
import { navigate } from '../lib/useRoute'
import { Workbench } from './Workbench'

export const ComponentPage = ({ entry }: { entry: CatalogEntry }) => {
    const { name, set, category, description, counterpart } = entry
    const { text, muted } = usePalette()
    const isSmall = useBreakpoints().breakPointLabel === 'sm'
    const source = loadPlayground(entry)
    const counterpartSet = otherSet(set)

    return (
        <Block
            display="flex"
            flexDirection="column"
            gap={24}
            padding={isSmall ? 16 : 32}
            width="100%"
            maxWidth={1120}
            marginX="auto"
            color={text}
        >
            <Block as="header" display="flex" flexDirection="column" gap={12}>
                <BreadcrumbV2
                    items={[
                        {
                            label: `${set.toUpperCase()} components`,
                            href: toHref(set),
                        },
                        { label: category, href: toHref(set) },
                        { label: name, href: toHref(set, name) },
                    ]}
                />
                <Block
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    flexWrap="wrap"
                    gap={12}
                >
                    <Block
                        display="flex"
                        alignItems="center"
                        flexWrap="wrap"
                        gap={12}
                        minWidth={0}
                    >
                        <Text
                            as="h1"
                            variant="heading.xl"
                            fontWeight={600}
                            style={{ overflowWrap: 'anywhere' }}
                        >
                            {name}
                        </Text>
                        <TagV2
                            text={set.toUpperCase()}
                            size={TagV2Size.SM}
                            type={TagV2Type.SUBTLE}
                            color={
                                set === 'v2'
                                    ? TagV2Color.PRIMARY
                                    : TagV2Color.NEUTRAL
                            }
                        />
                    </Block>
                    {counterpart && (
                        <ButtonV2
                            text={`Open ${counterpart} (${counterpartSet.toUpperCase()})`}
                            size={ButtonV2Size.SMALL}
                            buttonType={ButtonV2Type.SECONDARY}
                            onClick={() =>
                                navigate(counterpartSet, counterpart)
                            }
                        />
                    )}
                </Block>
                <Text variant="body.lg" color={muted}>
                    {description}
                </Text>
            </Block>

            {source ? (
                <Suspense
                    fallback={<Skeleton loading width="100%" height={320} />}
                >
                    <Workbench entry={entry} source={source} />
                </Suspense>
            ) : (
                <EmptyState
                    title="This playground isn't built yet"
                    description={`${name} is in the catalog, but its controls are still to come.`}
                />
            )}
        </Block>
    )
}
