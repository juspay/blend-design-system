import type { InputHTMLAttributes } from 'react'
import {
    MultiValueInput,
    TextInputSize,
    type MultiValueInputProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    list,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    MultiValueInputProps,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'MultiValueInput',
    component: MultiValueInput,
    initial: {
        value: '',
        label: 'Notify',
        hintText: 'Press Enter to add an address.',
        placeholder: 'name@company.com',
        tags: ['asha@example.com', 'dev@example.com'],
    },
    defaults: { size: TextInputSize.MEDIUM },
    controls: {
        ...texts('Content', [
            'label',
            'sublabel',
            'placeholder',
            'hintText',
            'helpIconHintText',
            'errorMessage',
        ]),
        size: options('Appearance', { TextInputSize }),
        value: text('State'),
        tags: list('State'),
        ...toggles('State', ['error', 'disabled', 'required']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
    },
    bind: { onChange: (value) => ({ value }) },
    events: ['onFocus', 'onBlur'],
    presets: {
        Error: { error: true, errorMessage: 'Add at least one address.' },
    },
    previewWidth: '420px',
    render: (props, set) => {
        const tags = props.tags ?? []
        return (
            <MultiValueInput
                {...props}
                onTagAdd={(tag) => set({ value: '', tags: [...tags, tag] })}
                onTagRemove={(tag) =>
                    set({ tags: tags.filter((item) => item !== tag) })
                }
            />
        )
    },
    code: {
        setup: ({
            value,
        }) => `const [draft, setDraft] = useState(${value('value') ?? "''"})
const [tags, setTags] = useState<string[]>(${value('tags') ?? '[]'})

const addTag = (tag: string) => {
    setTags([...tags, tag])
    setDraft('')
}
const removeTag = (tag: string) =>
    setTags(tags.filter((item) => item !== tag))`,
        props: {
            value: 'draft',
            onChange: 'setDraft',
            tags: 'tags',
            onTagAdd: 'addTag',
            onTagRemove: 'removeTag',
        },
    },
})
