import type { ReactNode } from 'react'
import {
    AccordionV2,
    AccordionV2Item,
    AccordionV2Type,
    ButtonV2,
    ButtonV2Size,
    ButtonV2Type,
} from '@juspay/blend-design-system'
import type { PlaygroundValues } from '../engine/definePlayground'
import { Block } from '../lib/blendInternals'
import type { Field } from './controlGroups'
import { Section } from './Section'

const describeJson = (value: unknown) => {
    if (value === undefined || value === null) return 'Not set'
    const isList = Array.isArray(value)
    const count = isList ? value.length : Object.keys(value).length
    const noun = isList ? 'item' : 'property'
    const plural = isList ? 'items' : 'properties'
    return `${count} ${count === 1 ? noun : plural}`
}

type DataControlsProps = {
    fields: Field[]
    values: PlaygroundValues
    renderControl: (field: Field) => ReactNode
    onReset: (name: string) => void
}

/** The props edited as JSON. Each editor loads when its row is opened. */
export const DataControls = ({
    fields,
    values,
    renderControl,
    onReset,
}: DataControlsProps) => (
    <Section title="Data" subtitle="Open a prop to edit it as JSON.">
        <Block padding={20}>
            <AccordionV2 accordionType={AccordionV2Type.BORDER} isMultiple>
                {fields.map((field) => (
                    <AccordionV2Item
                        key={field[0]}
                        value={field[0]}
                        title={field[0]}
                        subtext={[describeJson(values[field[0]]), field[1].hint]
                            .filter(Boolean)
                            .join('. ')}
                    >
                        <Block
                            role="group"
                            aria-label={field[0]}
                            display="flex"
                            flexDirection="column"
                            alignItems="flex-start"
                            gap={8}
                            padding={16}
                        >
                            {renderControl(field)}
                            {/* Always here, because invalid JSON leaves the value unchanged. */}
                            <ButtonV2
                                text={`Reset ${field[0]}`}
                                size={ButtonV2Size.SMALL}
                                buttonType={ButtonV2Type.SECONDARY}
                                onClick={() => onReset(field[0])}
                            />
                        </Block>
                    </AccordionV2Item>
                ))}
            </AccordionV2>
        </Block>
    </Section>
)
