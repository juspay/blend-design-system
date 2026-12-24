import { Suspense, use, useCallback, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import {
    BreadcrumbV2,
    ButtonV2,
    ButtonV2Size,
    ButtonV2Type,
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
import type {
    Emit,
    Playground,
    PlaygroundValues,
} from '../engine/definePlayground'
import { generateCode } from '../engine/generateCode'
import { usePalette } from '../engine/usePalette'
import { applyValues, resolveProps } from '../engine/values'
import { navigate } from '../lib/useRoute'
import { ControlsPanel } from './ControlsPanel'
import { ErrorBoundary } from './ErrorBoundary'
import { Section } from './Section'
import { FixedTheme } from './SiteTheme'
import { useSettings } from './settings'

const DEFAULT_PRESET = 'Default'
const MAX_EVENTS = 50

const getBaseline = (playground: Playground, preset: string) => ({
    ...playground.initial,
    ...playground.presets[preset],
})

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
    const { text, canvas } = usePalette()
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
        <Block paddingY={24}>
            <Section
                title="Events"
                subtitle="Newest first."
                trailing={
                    <ButtonV2
                        text="Clear events"
                        size={ButtonV2Size.SMALL}
                        buttonType={ButtonV2Type.SECONDARY}
                        onClick={onClear}
                    />
                }
            >
                <Block
                    display="flex"
                    flexDirection="column"
                    gap={16}
                    padding={20}
                >
                    {events.map(({ id, handler, summary }) => (
                        <KeyValuePairV2
                            key={id}
                            keyString={handler}
                            value={summary}
                        />
                    ))}
                </Block>
            </Section>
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

    const set = useCallback(
        (changes: PlaygroundValues) =>
            setValues((current) => applyValues(playground, current, changes)),
        [playground]
    )

    const loadPreset = (name: string) => {
        setPreset(name)
        setValues(getBaseline(playground, name))
        setVersion((current) => current + 1)
    }

    const emit: Emit = useCallback(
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
                ),
        []
    )

    // Logging an event must not hand the component new handlers: some components
    // call a handler again whenever it changes, which would never end.
    const props = useMemo(
        () => resolveProps(playground, values, emit, set),
        [playground, values, emit, set]
    )
    const tabsRef = useRef<HTMLDivElement>(null)
    const contentStartRef = useRef<HTMLDivElement>(null)

    /** After scrolling down one tab, the next still opens at its top. */
    const showContentStart = () => {
        const start = contentStartRef.current
        const tabs = tabsRef.current
        if (!start || !tabs) return
        const hidden =
            tabs.getBoundingClientRect().bottom -
            start.getBoundingClientRect().top
        if (hidden > 0) {
            start.closest('[data-main-content]')?.scrollBy({ top: -hidden })
        }
    }

    const code = useMemo(
        () => generateCode(playground, values),
        [playground, values]
    )
    const baseline = useMemo(
        () => getBaseline(playground, preset),
        [playground, preset]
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
                props={props}
                set={set}
            />
        </ErrorBoundary>
    )

    return (
        <TabsV2 defaultValue="controls" onValueChange={showContentStart}>
            {/*
             * The preview and tabs stay in view, so a change to any control is
             * visible as it happens. A small screen has room for the tabs only:
             * `contents` lets them stick on their own.
             */}
            <Block
                display={isSmall ? 'contents' : 'block'}
                position="sticky"
                top={0}
                zIndex={10}
                paddingTop={8}
                backgroundColor={page}
            >
                <Section
                    title="Preview"
                    subtitle={
                        isLightOnly
                            ? 'Shown in light mode, because most V1 components have no dark mode.'
                            : undefined
                    }
                    trailing={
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
                </Section>
                <Block
                    ref={tabsRef}
                    position={isSmall ? 'sticky' : 'static'}
                    top={0}
                    zIndex={10}
                    paddingTop={12}
                    backgroundColor={page}
                >
                    <TabsV2List>
                        <TabsV2Trigger value="controls">Controls</TabsV2Trigger>
                        <TabsV2Trigger value="code">Code</TabsV2Trigger>
                        <TabsV2Trigger value="events">
                            {events.length > 0
                                ? `Events (${events.length})`
                                : 'Events'}
                        </TabsV2Trigger>
                    </TabsV2List>
                </Block>
            </Block>
            <Block ref={contentStartRef} />

            <TabsV2Content value="controls">
                <ControlsPanel
                    key={version}
                    playground={playground}
                    values={values}
                    baseline={baseline}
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
    )
}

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
