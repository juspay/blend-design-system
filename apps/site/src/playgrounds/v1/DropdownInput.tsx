import type { InputHTMLAttributes } from 'react'
import {
    DropdownInput,
    DropdownPosition,
    TextInputSize,
    type DropdownInputProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    numbers,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

const CODES = [
    {
        items: [
            { label: '+91', value: '+91' },
            { label: '+1', value: '+1' },
            { label: '+44', value: '+44' },
        ],
    },
]

export default definePlayground<
    DropdownInputProps,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'DropdownInput',
    component: DropdownInput,
    initial: {
        value: '',
        label: 'Phone number',
        placeholder: '98765 43210',
        dropDownValue: '+91',
        dropDownItems: CODES,
        dropdownPosition: DropdownPosition.LEFT,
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
            'dropDownPlaceholder',
        ]),
        size: options('Appearance', { TextInputSize }),
        value: text('State'),
        dropDownValue: text('State'),
        ...toggles('State', ['error', 'disabled', 'required']),
        dropdownPosition: options('Layout', { DropdownPosition }),
        ...numbers('Layout', ['minMenuWidth', 'maxMenuWidth', 'maxMenuHeight']),
        slot: slot('Slots'),
        dropDownItems: json('Data'),
        dropdownName: omit('The form field name. It has no visible effect.'),
    },
    bind: {
        onChange: (event) => ({ value: event.target.value }),
        onDropDownChange: (dropDownValue) => ({ dropDownValue }),
    },
    events: ['onDropdownOpen', 'onDropdownClose', 'onFocus', 'onBlur'],
    presets: {
        Error: { error: true, errorMessage: 'Enter a 10-digit number.' },
    },
    previewWidth: '360px',
    code: {
        setup: ({
            value,
        }) => `const [value, setValue] = useState(${value('value') ?? "''"})
const [code, setCode] = useState(${value('dropDownValue') ?? "''"})`,
        props: {
            value: 'value',
            onChange: '(event) => setValue(event.target.value)',
            dropDownValue: 'code',
            onDropDownChange: 'setCode',
        },
    },
})
