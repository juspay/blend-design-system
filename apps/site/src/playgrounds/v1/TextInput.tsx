import type { InputHTMLAttributes } from 'react'
import {
    TextInput,
    TextInputSize,
    type TextInputProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    TextInputProps,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'TextInput',
    component: TextInput,
    initial: {
        value: '',
        label: 'Work email',
        placeholder: 'you@company.com',
        hintText: 'We send settlement reports here.',
    },
    defaults: { size: TextInputSize.MEDIUM, cursor: 'text' },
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
        cursor: options('Appearance', [
            'text',
            'pointer',
            'default',
            'not-allowed',
        ]),
        value: text('State'),
        ...toggles('State', ['error', 'disabled', 'required']),
        type: options('Behaviour', ['text', 'email', 'tel', 'password']),
        ...texts('Behaviour', ['name', 'autoComplete']),
        ...toggles('Behaviour', ['passwordToggle']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
        textInputGroupPosition: omit('Set by the group around the input.'),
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
        Error: {
            value: 'asha',
            error: true,
            errorMessage: 'Enter a valid email address.',
        },
        Password: {
            label: 'Password',
            placeholder: 'At least 12 characters',
            hintText: undefined,
            passwordToggle: true,
        },
    },
    previewWidth: '360px',
    code: controlledCode('value', 'onChange', {
        onChange: '(event) => setValue(event.target.value)',
    }),
})
