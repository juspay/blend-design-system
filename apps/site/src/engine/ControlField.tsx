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
    name: string
    control: FieldControl
    value: unknown
    onChange: (value: unknown) => void
}

const UNSET = '__unset__'

type SelectFieldProps = {
    name: string
    selected: string
    items: { value: string; label: string }[]
    unsetLabel?: string
    hint?: string
    onSelect: (id: string) => void
}

const SelectField = ({
    name,
    selected,
    items,
    unsetLabel,
    hint,
    onSelect,
}: SelectFieldProps) => (
    <SingleSelectV2
        label={name}
        hintText={hint}
        placeholder="Select"
        size={SingleSelectV2Size.SM}
        triggerDimensions={{ width: '100%' }}
        items={[
            {
                items: unsetLabel
                    ? [{ value: UNSET, label: unsetLabel }, ...items]
                    : items,
            },
        ]}
        selected={selected}
        onSelect={onSelect}
    />
)

const ListField = ({ name, value, onChange }: Omit<FieldProps, 'control'>) => {
    const [draft, setDraft] = useState('')
    const values = (value as string[] | undefined) ?? []
    return (
        <MultiValueInputV2
            label={name}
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
    name,
    value,
    hint,
    onChange,
}: Omit<FieldProps, 'control'> & { hint?: string }) => {
    const { muted, danger } = usePalette()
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
                    header={{ title: name }}
                    language="json"
                    placeholder="Not set"
                    height={height}
                    value={draft}
                    onChange={edit}
                />
            </Suspense>
            <Block role="status">
                <Text variant="body.sm" color={error ? danger : muted}>
                    {error
                        ? `Not valid JSON, so the preview keeps the last good value. ${error}`
                        : `Edit as JSON. ${hint ?? ''}`}
                </Text>
            </Block>
        </Block>
    )
}

/** One prop's input. The kind of control decides which Blend component it is. */
export const ControlField = ({
    name,
    control,
    value,
    onChange,
}: FieldProps) => {
    switch (control.kind) {
        case 'text': {
            const textValue = (value as string | undefined) ?? ''
            return control.isLong ? (
                <TextAreaV2
                    label={name}
                    placeholder="Not set"
                    size={InputSizeV2.SM}
                    rows={3}
                    value={textValue}
                    onChange={(event) => onChange(event.target.value)}
                />
            ) : (
                <TextInputV2
                    label={name}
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
                    label={{ text: name }}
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
                    label={name}
                    subLabel={control.hint}
                    size={SelectorV2Size.SM}
                    checked={value === true}
                    onCheckedChange={onChange}
                />
            )
        case 'options': {
            const current = control.options.find((item) => item.value === value)
            return (
                <SelectField
                    name={name}
                    hint={control.hint}
                    selected={current?.id ?? UNSET}
                    unsetLabel={value === undefined ? 'Not set' : undefined}
                    items={control.options.map(({ id, label }) => ({
                        value: id,
                        label,
                    }))}
                    onSelect={(id) =>
                        onChange(
                            control.options.find((item) => item.id === id)
                                ?.value
                        )
                    }
                />
            )
        }
        case 'slot':
            return (
                <SelectField
                    name={name}
                    hint={control.hint}
                    selected={(value as string | undefined) ?? UNSET}
                    unsetLabel="None"
                    items={Object.entries(SLOTS).map(([id, { label }]) => ({
                        value: id,
                        label,
                    }))}
                    onSelect={(id) => onChange(id === UNSET ? undefined : id)}
                />
            )
        case 'list':
            return <ListField name={name} value={value} onChange={onChange} />
        case 'date':
            return (
                <Block display="flex" flexDirection="column" gap={6}>
                    <Text variant="body.md">{name}</Text>
                    <SingleDatePicker
                        value={value as Date | undefined}
                        onChange={onChange}
                    />
                </Block>
            )
        case 'json':
            return (
                <JsonField
                    name={name}
                    value={value}
                    hint={control.hint}
                    onChange={onChange}
                />
            )
    }
}
