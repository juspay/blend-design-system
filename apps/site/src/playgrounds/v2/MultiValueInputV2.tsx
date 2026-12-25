import type { InputHTMLAttributes } from 'react'
import {
    InputSizeV2,
    MultiValueInputV2,
    TagShape,
    TagSize,
    TagVariant,
    type MultiValueInputV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

type Tags = NonNullable<MultiValueInputV2Props['tags']>

const tags: Tags = {
    value: ['asha@example.com', 'dev@example.com'],
    size: TagSize.SM,
    shape: TagShape.ROUNDED,
    variant: TagVariant.SUBTLE,
}

export default definePlayground<
    MultiValueInputV2Props,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'MultiValueInputV2',
    component: MultiValueInputV2,
    initial: {
        value: '',
        label: 'Notify',
        hintText: 'Press Enter to add an address.',
        placeholder: 'name@company.com',
        tags,
    },
    defaults: { size: InputSizeV2.MD },
    controls: {
        ...texts('Content', [
            'label',
            'sublabel',
            'placeholder',
            'hintText',
            'helpIconHintText',
            'errorMessage',
        ]),
        value: text('State'),
        size: options('Appearance', { InputSizeV2 }),
        ...toggles('State', ['error', 'disabled', 'required']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
        tags: json('Data', {
            enums: {
                size: { TagSize },
                shape: { TagShape },
                variant: { TagVariant },
            },
        }),
    },
    bind: { onChange: (value) => ({ value }) },
    events: ['onFocus', 'onBlur'],
    presets: {
        Error: { error: true, errorMessage: 'Add at least one address.' },
    },
    previewWidth: '420px',
    render: (props, set) => {
        const current = props.tags ?? tags
        return (
            <MultiValueInputV2
                {...props}
                onTagAdd={(tag) =>
                    set({
                        value: '',
                        tags: { ...current, value: [...current.value, tag] },
                    })
                }
                onTagRemove={(tag) =>
                    set({
                        tags: {
                            ...current,
                            value: current.value.filter((item) => item !== tag),
                        },
                    })
                }
            />
        )
    },
    code: {
        setup: ({ value }) =>
            `const [draft, setDraft] = useState(${value('value')})
const [tags, setTags] = useState(${value('tags') ?? '{\n    value: [] as string[],\n    size: TagSize.SM,\n    shape: TagShape.ROUNDED,\n    variant: TagVariant.SUBTLE,\n}'})

const addTag = (tag: string) => {
    setTags({ ...tags, value: [...tags.value, tag] })
    setDraft('')
}
const removeTag = (tag: string) =>
    setTags({ ...tags, value: tags.value.filter((item) => item !== tag) })`,
        imports: ['TagShape', 'TagSize', 'TagVariant'],
        props: {
            value: 'draft',
            onChange: 'setDraft',
            tags: 'tags',
            onTagAdd: 'addTag',
            onTagRemove: 'removeTag',
        },
    },
})
