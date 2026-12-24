import type { InputHTMLAttributes } from 'react'
import {
    InputSizeV2,
    TextInputV2,
    TextInputV2DropdownPosition,
    type TextInputV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    errorMessage,
    options,
    slotObject,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

const COUNTRY_CODES = [
    {
        items: [
            { label: '+91', value: '+91' },
            { label: '+1', value: '+1' },
        ],
    },
]

export default definePlayground<
    TextInputV2Props,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'TextInputV2',
    component: TextInputV2,
    initial: {
        value: '',
        label: 'Work email',
        placeholder: 'you@company.com',
        hintText: 'We send settlement reports here.',
    },
    defaults: { size: InputSizeV2.SM },
    controls: {
        ...texts('Content', [
            'label',
            'subLabel',
            'placeholder',
            'hintText',
            'helpIconText',
        ]),
        value: text('State'),
        size: options('Appearance', { InputSizeV2 }),
        error: errorMessage('State'),
        ...toggles('State', ['disabled', 'required']),
        type: options('Behaviour', ['text', 'email', 'tel', 'password']),
        ...texts('Behaviour', ['name', 'autoComplete']),
        ...toggles('Behaviour', ['passwordToggle']),
        dropdown: options(
            'Slots',
            { TextInputV2DropdownPosition },
            {
                as: (position, emit) => ({
                    position,
                    placeholder: 'Code',
                    items: COUNTRY_CODES,
                    selected: '+91',
                    onSelect: emit('dropdown.onSelect'),
                }),
                asCode: (code) => `{
    position: ${code},
    placeholder: 'Code',
    items: [{ items: [{ label: '+91', value: '+91' }] }],
    selected: '+91',
    onSelect: () => {},
}`,
            }
        ),
        leftSlot: slotObject('Slots'),
        rightSlot: slotObject('Slots'),
    },
    bind: { onChange: (event) => ({ value: event.target.value }) },
    events: ['onFocus', 'onBlur'],
    presets: {
        'Browser autofill': {
            type: 'email',
            name: 'email',
            autoComplete: 'email',
            hintText: 'Choose an address your browser has saved.',
        },
        Error: { value: 'asha', error: 'Enter a valid email address.' },
        Password: {
            label: 'Password',
            placeholder: 'At least 12 characters',
            hintText: undefined,
            passwordToggle: true,
        },
        'Phone number': {
            label: 'Phone number',
            placeholder: '98765 43210',
            hintText: undefined,
            dropdown: TextInputV2DropdownPosition.LEFT,
        },
    },
    previewWidth: '360px',
    code: controlledCode('value', 'onChange', {
        onChange: '(event) => setValue(event.target.value)',
    }),
})
