import { Suspense, use, useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import {
    AccordionV2,
    AccordionV2Item,
    BreadcrumbV2,
    ButtonV2,
    ButtonV2Size,
    ButtonV2Type,
    CardV2,
    CodeBlock,
    EmptyState,
    KeyValuePairV2,
    SingleSelectV2,
    SingleSelectV2Size,
    Skeleton,
    TabsV2,
    TabsV2Content,
    TabsV2List,
    TabsV2Trigger,
    TagV2,
    TagV2Color,
    TagV2Size,
    TagV2Type,
    Theme,
} from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import { useBreakpoints } from '../../../../packages/blend/lib/hooks/useBreakPoints'
import { loadPlayground, otherSet, toHref, type CatalogEntry } from '../catalog'
import { ControlField } from '../engine/ControlField'
import {
    CONTROL_GROUPS,
    type Emit,
    type Playground,
    type PlaygroundValues,
} from '../engine/definePlayground'
import { generateCode } from '../engine/generateCode'
import { usePalette } from '../engine/usePalette'
import {
    applyValues,
    getFields,
    getOmitted,
    resolveProps,
} from '../engine/values'
import { navigate } from '../lib/useRoute'
import { ErrorBoundary } from './ErrorBoundary'
import { FixedTheme } from './SiteTheme'
import { useSettings } from './settings'

const DEFAULT_PRESET = 'Default'
const MAX_EVENTS = 50

type LoggedEvent = { id: number; handler: string; summary: string }

const describeArgument = (argument: unknown): string => {
    if (typeof argument === 'object' && argument !== null) {
        if ('nativeEvent' in argument) {
            const { type, target } = argument as unknown as Event
            const value = (target as HTMLInputElement | null)?.value
            return value ? `${type} event, value "${value}"` : `${type} event`
        }
        if (argument instanceof Event) return `${argument.type} event`
    }
    try {
        return JSON.stringify(argument) ?? 'undefined'
    } catch {
        return String(argument)
    }
}

const Preview = ({
    playground,
    props,
    set,
}: {
    playground: Playground
    props: PlaygroundValues
    set: (values: PlaygroundValues) => void
}) => {
    const { text, canvas, outline } = usePalette()
    const { component: Component, render, previewWidth } = playground
    return (
        <Block
            data-preview
            display="flex"
            alignItems="safe center"
            justifyContent="safe center"
            minHeight={200}
            maxHeight="45vh"
            padding={32}
            borderRadius={8}
            border={`1px solid ${outline}`}
            backgroundColor={canvas}
            color={text}
            overflow="auto"
        >
            <Block width={previewWidth} maxWidth="100%">
                {render ? render(props, set) : <Component {...props} />}
            </Block>
        </Block>
    )
}

const Controls = ({
    playground,
    values,
    onChange,
}: {
    playground: Playground
    values: PlaygroundValues
    onChange: (name: string, value: unknown) => void
}) => {
    const { muted } = usePalette()
    const fields = getFields(playground)
    const omitted = getOmitted(playground)

    const renderField = ([name, control]: (typeof fields)[number]) => (
        <ControlField
            key={name}
            name={name}
            control={control}
            value={values[name] ?? playground.defaults[name]}
            onChange={(value) => onChange(name, value)}
        />
    )

    return (
        <Block display="flex" flexDirection="column" gap={32} paddingY={24}>
            {CONTROL_GROUPS.map((group) => {
                const inGroup = fields.filter(
                    ([, control]) => control.group === group
                )
                if (inGroup.length === 0) return null
                const isData = group === 'Data'
                return (
                    <Block
                        key={group}
                        as="section"
                        aria-label={group}
                        display="flex"
                        flexDirection="column"
                        gap={16}
                    >
                        <Text as="h2" variant="heading.sm" fontWeight={600}>
                            {group}
                        </Text>
                        <Block
                            display="grid"
                            gap={16}
                            alignItems="start"
                            style={{
                                gridTemplateColumns: isData
                                    ? 'minmax(0, 1fr)'
                                    : 'repeat(auto-fill, minmax(220px, 1fr))',
                            }}
                        >
                            {inGroup
                                .filter(([, { kind }]) => kind !== 'toggle')
                                .map(renderField)}
                        </Block>
                        <Block
                            display="flex"
                            flexWrap="wrap"
                            rowGap={12}
                            columnGap={24}
                        >
                            {inGroup
                                .filter(([, { kind }]) => kind === 'toggle')
                                .map(renderField)}
                        </Block>
                    </Block>
                )
            })}
            {omitted.length > 0 && (
                <AccordionV2>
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

const Events = ({
    events,
    onClear,
}: {
    events: LoggedEvent[]
    onClear: () => void
}) => {
    if (events.length === 0) {
        return (
            <EmptyState
                size="sm"
                title="No events yet"
                description="Use the component in the preview to see which handlers it calls."
            />
        )
    }
    return (
        <Block
            display="flex"
            flexDirection="column"
            alignItems="flex-start"
            gap={16}
            paddingY={24}
        >
            <ButtonV2
                text="Clear events"
                size={ButtonV2Size.SMALL}
                buttonType={ButtonV2Type.SECONDARY}
                onClick={onClear}
            />
            {events.map(({ id, handler, summary }) => (
                <KeyValuePairV2 key={id} keyString={handler} value={summary} />
            ))}
        </Block>
    )
}

const Workbench = ({
    entry,
    source,
}: {
    entry: CatalogEntry
    source: Promise<Playground>
}) => {
    const playground = use(source)
    const { theme } = useSettings()
    const { page } = usePalette()
    const isSmall = useBreakpoints().breakPointLabel === 'sm'
    const [values, setValues] = useState<PlaygroundValues>(playground.initial)
    const [preset, setPreset] = useState(DEFAULT_PRESET)
    // Remounts inputs that keep their own draft, such as the JSON editor.
    const [version, setVersion] = useState(0)
    const [events, setEvents] = useState<LoggedEvent[]>([])

    const set = (changes: PlaygroundValues) =>
        setValues((current) => applyValues(playground, current, changes))

    const loadPreset = (name: string) => {
        setPreset(name)
        setValues({ ...playground.initial, ...playground.presets[name] })
        setVersion((current) => current + 1)
    }

    const emit: Emit =
        (handler) =>
        (...args) =>
            setEvents((current) =>
                [
                    {
                        id: (current[0]?.id ?? 0) + 1,
                        handler,
                        summary:
                            args.map(describeArgument).join(', ') ||
                            'no arguments',
                    },
                    ...current,
                ].slice(0, MAX_EVENTS)
            )

    const code = useMemo(
        () => generateCode(playground, values),
        [playground, values]
    )
    const presetNames = [DEFAULT_PRESET, ...Object.keys(playground.presets)]
    const isLightOnly = entry.set === 'v1' && theme === Theme.DARK

    const preview = (
        <ErrorBoundary
            resetKey={values}
            onReset={() => loadPreset(DEFAULT_PRESET)}
        >
            <Preview
                key={version}
                playground={playground}
                props={resolveProps(playground, values, emit, set)}
                set={set}
            />
        </ErrorBoundary>
    )

    return (
        <>
            {/* Stays in view, so a change to any control is visible as it happens. */}
            <Block
                position={isSmall ? 'static' : 'sticky'}
                top={0}
                zIndex={10}
                paddingY={8}
                backgroundColor={page}
            >
                <CardV2
                    role="region"
                    title="Preview"
                    subtitle={
                        isLightOnly
                            ? 'Shown in light mode, because most V1 components have no dark mode.'
                            : undefined
                    }
                    trailingSlot={
                        <Block display="flex" alignItems="center" gap={8}>
                            {presetNames.length > 1 && (
                                <SingleSelectV2
                                    aria-label="Preset"
                                    placeholder="Preset"
                                    size={SingleSelectV2Size.SM}
                                    items={[
                                        {
                                            items: presetNames.map((name) => ({
                                                value: name,
                                                label: name,
                                            })),
                                        },
                                    ]}
                                    selected={preset}
                                    onSelect={loadPreset}
                                />
                            )}
                            <ButtonV2
                                text="Reset"
                                size={ButtonV2Size.SMALL}
                                buttonType={ButtonV2Type.SECONDARY}
                                leftSlot={{
                                    slot: (
                                        <RotateCcw
                                            size={14}
                                            aria-hidden="true"
                                        />
                                    ),
                                }}
                                onClick={() => loadPreset(DEFAULT_PRESET)}
                            />
                        </Block>
                    }
                >
                    {isLightOnly ? (
                        <FixedTheme theme={Theme.LIGHT}>{preview}</FixedTheme>
                    ) : (
                        preview
                    )}
                </CardV2>
            </Block>

            <TabsV2 defaultValue="controls">
                <TabsV2List>
                    <TabsV2Trigger value="controls">Controls</TabsV2Trigger>
                    <TabsV2Trigger value="code">Code</TabsV2Trigger>
                    <TabsV2Trigger value="events">
                        {events.length > 0
                            ? `Events (${events.length})`
                            : 'Events'}
                    </TabsV2Trigger>
                </TabsV2List>
                <TabsV2Content value="controls">
                    <Controls
                        key={version}
                        playground={playground}
                        values={values}
                        onChange={(name, value) => set({ [name]: value })}
                    />
                </TabsV2Content>
                <TabsV2Content value="code">
                    <Block paddingY={24}>
                        <CodeBlock
                            code={code}
                            language="tsx"
                            header="Example.tsx"
                        />
                    </Block>
                </TabsV2Content>
                <TabsV2Content value="events">
                    <Events events={events} onClear={() => setEvents([])} />
                </TabsV2Content>
            </TabsV2>
        </>
    )
}

export const ComponentPage = ({ entry }: { entry: CatalogEntry }) => {
    const { name, set, category, description, counterpart } = entry
    const { text, muted } = usePalette()
    const source = loadPlayground(entry)
    const counterpartSet = otherSet(set)

    return (
        <Block
            display="flex"
            flexDirection="column"
            gap={24}
            padding={32}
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
                    <Block display="flex" alignItems="center" gap={12}>
                        <Text as="h1" variant="heading.xl" fontWeight={600}>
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
