import { use, useCallback, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import {
    ButtonV2,
    ButtonV2Size,
    ButtonV2Type,
    CodeBlock,
    SingleSelectV2,
    SingleSelectV2Size,
    TabsV2,
    TabsV2Content,
    TabsV2List,
    TabsV2Trigger,
    Theme,
} from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import { useBreakpoints } from '../../../../packages/blend/lib/hooks/useBreakPoints'
import type { CatalogEntry } from '../catalog'
import type {
    Emit,
    Playground,
    PlaygroundValues,
} from '../engine/definePlayground'
import { generateCode } from '../engine/generateCode'
import { usePalette } from '../engine/usePalette'
import { applyValues, resolveProps } from '../engine/values'
import { describeArgument } from '../lib/describeArgument'
import { ControlsPanel } from './ControlsPanel'
import { ErrorBoundary } from './ErrorBoundary'
import { Events, type LoggedEvent } from './Events'
import { Preview } from './Preview'
import { Section } from './Section'
import { FixedTheme } from './SiteTheme'
import { useSettings } from './settings'

const DEFAULT_PRESET = 'Default'
const MAX_EVENTS = 50

const getBaseline = (playground: Playground, preset: string) => ({
    ...playground.initial,
    ...playground.presets[preset],
})

export const Workbench = ({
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
