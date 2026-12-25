import { useState } from 'react'
import { Search } from 'lucide-react'
import {
    InputSizeV2,
    SelectorV2Size,
    SwitchV2,
    TextInputV2,
} from '@juspay/blend-design-system'
import { ControlField } from '../engine/ControlField'
import {
    CONTROL_GROUPS,
    type Playground,
    type PlaygroundValues,
} from '../engine/definePlayground'
import { usePalette } from '../engine/usePalette'
import { getFields, getOmitted } from '../engine/values'
import { Block, Text } from '../lib/blendInternals'
import { isJson, toColumns, type Field, type Group } from './controlGroups'
import { ControlRow } from './ControlRow'
import { DataControls } from './DataControls'
import { OmittedProps } from './OmittedProps'
import { Section } from './Section'

type ControlsPanelProps = {
    playground: Playground
    values: PlaygroundValues
    /** What the current preset set, which a reset goes back to. */
    baseline: PlaygroundValues
    onChange: (name: string, value: unknown) => void
}

export const ControlsPanel = ({
    playground,
    values,
    baseline,
    onChange,
}: ControlsPanelProps) => {
    const { muted } = usePalette()
    const [query, setQuery] = useState('')
    const [isSetOnly, setIsSetOnly] = useState(false)
    // Counts resets, to remount inputs that keep a draft of their own.
    const [resets, setResets] = useState<Record<string, number>>({})

    const fields = getFields(playground)
    const omitted = getOmitted(playground)
    const isSet = (name: string) => values[name] !== undefined
    const isVisible = ([name]: Field) =>
        name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (!isSetOnly || isSet(name))

    const columns = toColumns(
        CONTROL_GROUPS.map((title) => ({
            title,
            fields: fields.filter(
                (field) => field[1].group === title && !isJson(field)
            ),
        })).filter((group) => group.fields.length > 0)
    )
    const jsonFields = fields.filter(isJson).filter(isVisible)
    const visibleCount = fields.filter(isVisible).length
    const setCount = fields.filter(([name]) => isSet(name)).length

    const isChanged = (name: string) => !Object.is(values[name], baseline[name])

    const reset = (name: string) => {
        onChange(name, baseline[name])
        setResets((current) => ({
            ...current,
            [name]: (current[name] ?? 0) + 1,
        }))
    }

    const renderControl = ([name, control]: Field, labelId?: string) => (
        <ControlField
            key={resets[name]}
            labelId={labelId}
            control={control}
            value={values[name] ?? playground.defaults[name]}
            onChange={(value) => onChange(name, value)}
        />
    )

    const renderGroup = (group: Group) => {
        const visible = group.fields.filter(isVisible)
        if (visible.length === 0) return null
        return (
            <Section key={group.title} title={group.title}>
                <Block
                    display="flex"
                    flexDirection="column"
                    gap={16}
                    padding={20}
                >
                    {visible.map((field) => (
                        <ControlRow
                            key={field[0]}
                            name={field[0]}
                            control={field[1]}
                            isSet={isSet(field[0])}
                            onReset={
                                isChanged(field[0])
                                    ? () => reset(field[0])
                                    : undefined
                            }
                        >
                            {(labelId) => renderControl(field, labelId)}
                        </ControlRow>
                    ))}
                </Block>
            </Section>
        )
    }

    return (
        <Block display="flex" flexDirection="column" gap={24} paddingY={24}>
            <Block
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={16}
            >
                <Block width={260}>
                    <TextInputV2
                        aria-label="Filter props"
                        placeholder="Filter props"
                        size={InputSizeV2.SM}
                        leftSlot={{
                            slot: <Search size={14} aria-hidden="true" />,
                        }}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </Block>
                <SwitchV2
                    label={`Only props in use (${setCount} of ${fields.length})`}
                    size={SelectorV2Size.MD}
                    checked={isSetOnly}
                    onCheckedChange={setIsSetOnly}
                />
            </Block>

            {visibleCount === 0 && (
                <Block role="status" paddingY={24}>
                    <Text variant="body.md" color={muted} textAlign="center">
                        {query
                            ? `No prop matches “${query}”.`
                            : 'No props are in use.'}
                    </Text>
                </Block>
            )}

            <Block
                display="grid"
                gap={24}
                alignItems="start"
                style={{
                    gridTemplateColumns:
                        'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
                }}
            >
                {columns.map((column) => (
                    <Block
                        key={column[0].title}
                        display="flex"
                        flexDirection="column"
                        gap={24}
                        minWidth={0}
                    >
                        {column.map(renderGroup)}
                    </Block>
                ))}
            </Block>

            {jsonFields.length > 0 && (
                <DataControls
                    fields={jsonFields}
                    values={values}
                    renderControl={(field) => renderControl(field)}
                    onReset={reset}
                />
            )}

            {omitted.length > 0 && !query && !isSetOnly && (
                <OmittedProps omitted={omitted} />
            )}
        </Block>
    )
}
