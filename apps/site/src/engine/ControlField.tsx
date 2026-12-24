import { lazy, Suspense, useState } from 'react'
import {
    InputSizeV2,
    MultiValueInputV2,
    NumberInputV2,
    SelectorV2Size,
    SingleDatePicker,
    SingleSelectV2,
    SingleSelectV2Size,
    Skeleton,
    SwitchV2,
    TagShape,
    TagSize,
    TabsV2,
    TabsV2List,
    TabsV2Size,
    TabsV2Trigger,
    TabsV2Variant,
    TagVariant,
    TextAreaV2,
    TextInputV2,
} from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../packages/blend/lib/components/Text/Text'
import type { FieldControl } from './definePlayground'
import { SLOTS } from './slots'
import { usePalette } from './usePalette'

// Monaco is large, and only JSON controls need it.
const CodeEditorV2 = lazy(
    () =>
        import('../../../../packages/blend/lib/components/CodeEditorV2/CodeEditorV2')
)

type FieldProps = {
    /** The element that names this control. JSON editors need none: their panel does it. */
    labelId?: string
    control: FieldControl
    value: unknown
    onChange: (value: unknown) => void
}

const UNSET = '__unset__'

type Choice = { id: string; label: string }

type ChoiceFieldProps = {
    labelId?: string
    choices: Choice[]
    selected: string
    onSelect: (id: string) => void
}

const MAX_SEGMENTS = 4
const MAX_SEGMENT_LETTERS = 16

/** Few enough and short enough to show side by side in one row. */
const fitsSegments = (choices: Choice[]) =>
    choices.length <= MAX_SEGMENTS &&
    choices.map(({ label }) => label).join('').length <= MAX_SEGMENT_LETTERS

const SegmentField = ({
    labelId,
    choices,
    selected,
    onSelect,
}: ChoiceFieldProps) => (
    // The tab list pads itself by 4px; this lines it up with the other inputs.
    <Block marginLeft={-4}>
        <TabsV2
            variant={TabsV2Variant.PILLS}
            size={TabsV2Size.SM}
            fitContent
            value={selected}
            onValueChange={onSelect}
        >
            <TabsV2List aria-labelledby={labelId}>
                {choices.map(({ id, label }) => (
                    <TabsV2Trigger key={id} value={id}>
                        {label}
                    </TabsV2Trigger>
                ))}
            </TabsV2List>
        </TabsV2>
    </Block>
)

const SelectField = ({
    labelId,
    choices,
    selected,
    onSelect,
}: ChoiceFieldProps) => (
    <SingleSelectV2
        aria-labelledby={labelId}
        placeholder="Not set"
        size={SingleSelectV2Size.SM}
        triggerDimensions={{ width: '100%' }}
        items={[
            {
                items: choices.map(({ id, label }) => ({ value: id, label })),
            },
        ]}
        selected={selected}
        onSelect={onSelect}
    />
)

const ListField = ({
    labelId,
    value,
    onChange,
}: Omit<FieldProps, 'control'>) => {
    const [draft, setDraft] = useState('')
    const values = (value as string[] | undefined) ?? []
    return (
        <MultiValueInputV2
            aria-labelledby={labelId}
            placeholder="Type and press Enter"
            size={InputSizeV2.SM}
            value={draft}
            onChange={setDraft}
            tags={{
                value: values,
                size: TagSize.SM,
                shape: TagShape.ROUNDED,
                variant: TagVariant.SUBTLE,
            }}
            onTagAdd={(tag) => {
                onChange([...values, tag])
                setDraft('')
            }}
            onTagRemove={(tag) =>
                onChange(values.filter((item) => item !== tag))
            }
        />
    )
}

const LINE_HEIGHT = 23
const MAX_EDITOR_LINES = 11

const JsonField = ({
    value,
    onChange,
}: Pick<FieldProps, 'value' | 'onChange'>) => {
    const { danger } = usePalette()
    const [draft, setDraft] = useState(() =>
        value === undefined ? '' : JSON.stringify(value, null, 4)
    )
    const [error, setError] = useState<string>()
    // Sized once: growing while someone types would move the text under them.
    const [height] = useState(() => {
        const lines = Math.max(draft.split('\n').length, 3)
        return Math.min(lines, MAX_EDITOR_LINES) * LINE_HEIGHT
    })

    const edit = (next: string) => {
        setDraft(next)
        try {
            onChange(next.trim() === '' ? undefined : JSON.parse(next))
            setError(undefined)
        } catch (cause) {
            setError((cause as Error).message)
        }
    }

    return (
        <Block display="flex" flexDirection="column" gap={6} width="100%">
            <Suspense
                fallback={<Skeleton loading width="100%" height={height} />}
            >
                <CodeEditorV2
                    header={{ showHeader: false }}
                    language="json"
                    placeholder="Not set"
                    height={height}
                    value={draft}
                    onChange={edit}
                />
            </Suspense>
            <Block role="status">
                {error && (
                    <Text variant="body.sm" color={danger}>
                        {`Not valid JSON, so the preview keeps the last good value. ${error}`}
                    </Text>
                )}
            </Block>
        </Block>
    )
}

/** One prop's input. The kind of control decides which Blend component it is. */
export const ControlField = ({
    labelId,
    control,
    value,
    onChange,
}: FieldProps) => {
    switch (control.kind) {
        case 'text': {
            const textValue = (value as string | undefined) ?? ''
            return control.isLong ? (
                <TextAreaV2
                    aria-labelledby={labelId}
                    placeholder="Not set"
                    size={InputSizeV2.SM}
                    rows={3}
                    value={textValue}
                    onChange={(event) => onChange(event.target.value)}
                />
            ) : (
                <TextInputV2
                    aria-labelledby={labelId}
                    placeholder="Not set"
                    size={InputSizeV2.SM}
                    value={textValue}
                    onChange={(event) => onChange(event.target.value)}
                />
            )
        }
        case 'number':
            return (
                <NumberInputV2
                    aria-labelledby={labelId}
                    placeholder="Not set"
                    size={InputSizeV2.SM}
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={(value as number | undefined) ?? null}
                    onChange={({ target }) =>
                        onChange(
                            target.value === ''
                                ? undefined
                                : Number(target.value)
                        )
                    }
                />
            )
        case 'toggle':
            return (
                <SwitchV2
                    aria-labelledby={labelId}
                    size={SelectorV2Size.MD}
                    checked={value === true}
                    onCheckedChange={onChange}
                />
            )
        case 'options': {
            const { options } = control
            const ChoiceField = fitsSegments(options)
                ? SegmentField
                : SelectField
            return (
                <ChoiceField
                    labelId={labelId}
                    choices={options}
                    selected={
                        options.find((item) => item.value === value)?.id ?? ''
                    }
                    onSelect={(id) =>
                        onChange(options.find((item) => item.id === id)?.value)
                    }
                />
            )
        }
        case 'slot':
            return (
                <SelectField
                    labelId={labelId}
                    choices={[
                        { id: UNSET, label: 'None' },
                        ...Object.entries(SLOTS).map(([id, { label }]) => ({
                            id,
                            label,
                        })),
                    ]}
                    selected={(value as string | undefined) ?? UNSET}
                    onSelect={(id) => onChange(id === UNSET ? undefined : id)}
                />
            )
        case 'list':
            return (
                <ListField
                    labelId={labelId}
                    value={value}
                    onChange={onChange}
                />
            )
        case 'date':
            return (
                <Block role="group" aria-labelledby={labelId}>
                    <SingleDatePicker
                        value={value as Date | undefined}
                        onChange={onChange}
                    />
                </Block>
            )
        case 'json':
            return <JsonField value={value} onChange={onChange} />
    }
}
