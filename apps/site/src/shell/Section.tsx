import type { ReactNode } from 'react'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import { usePalette } from '../engine/usePalette'
import { SiteCard } from './SiteCard'

type SectionProps = {
    title: string
    subtitle?: string
    trailing?: ReactNode
    children: ReactNode
}

/** A card with a header bar. The content pads itself, so it can fill the card. */
export const Section = ({
    title,
    subtitle,
    trailing,
    children,
}: SectionProps) => {
    const { muted, outline } = usePalette()
    return (
        <SiteCard role="region" aria-label={title}>
            {/* One child, so the card's own gap stays out of the layout. */}
            <Block>
                <Block
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    flexWrap="wrap"
                    gap={12}
                    minHeight={56}
                    paddingX={20}
                    paddingY={12}
                    borderBottom={`1px solid ${outline}`}
                >
                    <Block display="flex" flexDirection="column" gap={2}>
                        <Text as="h2" variant="body.lg" fontWeight={600}>
                            {title}
                        </Text>
                        {subtitle && (
                            <Text variant="body.md" color={muted}>
                                {subtitle}
                            </Text>
                        )}
                    </Block>
                    {trailing}
                </Block>
                {children}
            </Block>
        </SiteCard>
    )
}
