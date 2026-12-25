import {
    AccordionV2,
    AccordionV2Item,
    AccordionV2Type,
} from '@juspay/blend-design-system'
import { usePalette } from '../engine/usePalette'
import type { getOmitted } from '../engine/values'
import { Block, Text } from '../lib/blendInternals'

type OmittedPropsProps = { omitted: ReturnType<typeof getOmitted> }

/** The props with no control, and why. */
export const OmittedProps = ({ omitted }: OmittedPropsProps) => {
    const { muted } = usePalette()
    return (
        <AccordionV2 accordionType={AccordionV2Type.BORDER}>
            <AccordionV2Item
                value="omitted"
                title={`Props without a control (${omitted.length})`}
            >
                <Block
                    display="flex"
                    flexDirection="column"
                    gap={12}
                    padding={16}
                >
                    {omitted.map(({ name, reason }) => (
                        <Text key={name} variant="body.md">
                            {name}
                            <Text as="span" variant="body.md" color={muted}>
                                {`: ${reason}`}
                            </Text>
                        </Text>
                    ))}
                </Block>
            </AccordionV2Item>
        </AccordionV2>
    )
}
