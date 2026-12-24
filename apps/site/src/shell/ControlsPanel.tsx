import { useId, useState, type ReactNode } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import {
    AccordionV2,
    AccordionV2Item,
    AccordionV2Type,
    ButtonV2,
    ButtonV2Size,
    ButtonV2SubType,
    ButtonV2Type,
    InputSizeV2,
    SelectorV2Size,
    SwitchV2,
    TextInputV2,
} from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import { useBreakpoints } from '../../../../packages/blend/lib/hooks/useBreakPoints'
import { ControlField } from '../engine/ControlField'
import {
    CONTROL_GROUPS,
    type FieldControl,
    type Playground,
    type PlaygroundValues,
} from '../engine/definePlayground'
import { usePalette } from '../engine/usePalette'
import { getFields, getOmitted } from '../engine/values'
import { Section } from './Section'

type Field = [name: string, control: FieldControl]
type Group = { title: string; fields: Field[] }

const isJson = ([, { kind }]: Field) => kind === 'json'

/** Controls too tall or wide to share a line with their name. */
const needsOwnLine = (control: FieldControl) =>
    control.kind === 'list' || (control.kind === 'text' && control.isLong)

const getHeight = ({ fields }: Group) =>
    fields.reduce(
        (total, [, control]) => total + (needsOwnLine(control) ? 3 : 1),
        2
    )

/**
 * Splits the groups over two columns of about the same height. It works from
 * every field, so filtering never moves a group to the other side.
 */
const toColumns = (groups: Group[]) => {
    const columns: [Group[], Group[]] = [[], []]
    const heights = [0, 0]
    for (const group of groups) {
        const shorter = heights[0] <= heights[1] ? 0 : 1
        columns[shorter].push(group)
        heights[shorter] += getHeight(group)
    }
    return columns.filter((column) => column.length > 0)
}

const describeJson = (value: unknown) => {
    if (value === undefined || value === null) return 'Not set'
    const isList = Array.isArray(value)
    const count = isList ? value.length : Object.keys(value).length
    const noun = isList ? 'item' : 'property'
    const plural = isList ? 'items' : 'properties'
    return `${count} ${count === 1 ? noun : plural}`
}

const ResetButton = ({
    name,
    onReset,
}: {
    name: string
    onReset: () => void
}) => (
    <ButtonV2
        aria-label={`Reset ${name}`}
        size={ButtonV2Size.SMALL}
        subType={ButtonV2SubType.INLINE}
        leftSlot={{ slot: <RotateCcw size={12} aria-hidden="true" /> }}
        onClick={onReset}
    />
)

const Row = ({
    name,
    control,
    isSet,
    onReset,
    children,
}: {
    name: string
    control: FieldControl
    isSet: boolean
    /** Missing while the prop still has the preset's value. */
    onReset?: () => void
    children: (labelId: string) => ReactNode
}) => {
    const { text, muted } = usePalette()
    const isSmall = useBreakpoints().breakPointLabel === 'sm'
    const labelId = useId()
    const isToggle = control.kind === 'toggle'
    const isStacked = needsOwnLine(control) || (isSmall && !isToggle)
    return (
        <Block
            display="flex"
            flexDirection={isStacked ? 'column' : 'row'}
            alignItems={isStacked ? 'stretch' : 'center'}
            gap={isStacked ? 8 : 16}
            minHeight={isStacked ? undefined : 36}
        >
            <Block
                flexGrow={1}
                flexShrink={1}
                flexBasis={isStacked ? 'auto' : '38%'}
                minWidth={0}
            >
                <Block display="flex" alignItems="center" gap={4}>
                    {/* On a Block, because Text does not pass `id` through. */}
                    <Block as="span" id={labelId}>
                        <Text
                            as="span"
                            variant="body.md"
                            fontWeight={isSet ? 600 : 400}
                            color={isSet ? text : muted}
                            style={{ overflowWrap: 'anywhere' }}
                        >
                            {name}
                        </Text>
                    </Block>
                    {onReset && <ResetButton name={name} onReset={onReset} />}
                </Block>
                {control.hint && (
                    <Text variant="body.sm" color={muted}>
                        {control.hint}
                    </Text>
                )}
            </Block>
            {/* A switch keeps its own width, which leaves the rest to the name. */}
            <Block
                flexGrow={isToggle ? 0 : 1}
                flexShrink={isToggle ? 0 : 1}
                flexBasis={isStacked || isToggle ? 'auto' : '62%'}
                minWidth={0}
                // Cancels the space `SwitchV2` keeps for a label of its own.
                marginRight={isToggle ? -8 : undefined}
            >
                {children(labelId)}
            </Block>
        </Block>
    )
}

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
                        <Row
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
                        </Row>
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
                <Section
                    title="Data"
                    subtitle="Open a prop to edit it as JSON."
                >
                    <Block padding={20}>
                        <AccordionV2
                            accordionType={AccordionV2Type.BORDER}
                            isMultiple
                        >
                            {jsonFields.map((field) => (
                                <AccordionV2Item
                                    key={field[0]}
                                    value={field[0]}
                                    title={field[0]}
                                    subtext={[
                                        describeJson(values[field[0]]),
                                        field[1].hint,
                                    ]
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
                                            onClick={() => reset(field[0])}
                                        />
                                    </Block>
                                </AccordionV2Item>
                            ))}
                        </AccordionV2>
                    </Block>
                </Section>
            )}

            {omitted.length > 0 && !query && !isSetOnly && (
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
                                    <Text
                                        as="span"
                                        variant="body.md"
                                        color={muted}
                                    >
                                        {`: ${reason}`}
                                    </Text>
                                </Text>
                            ))}
                        </Block>
                    </AccordionV2Item>
                </AccordionV2>
            )}
        </Block>
    )
}
