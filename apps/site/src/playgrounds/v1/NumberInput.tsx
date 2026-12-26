import type { InputHTMLAttributes } from 'react'
import {
    NumberInput,
    NumberInputSize,
    type NumberInputProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    number,
    options,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    NumberInputProps,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'NumberInput',
    component: NumberInput,
    initial: {
        label: 'Retry attempts',
        hintText: 'Between 0 and 10.',
        value: 3,
        min: 0,
        max: 10,
    },
    defaults: { size: NumberInputSize.MEDIUM, step: 1 },
    controls: {
        ...texts('Content', [
            'label',
            'sublabel',
            'placeholder',
            'hintText',
            'helpIconHintText',
            'errorMessage',
        ]),
        size: options('Appearance', { NumberInputSize }),
        value: number('State'),
        ...toggles('State', ['error', 'disabled', 'required']),
        min: number('Behaviour'),
        max: number('Behaviour'),
        step: number('Behaviour'),
        ...toggles('Behaviour', ['preventNegative']),
    },
    bind: {
        onChange: ({ target }) => ({
            value: target.value === '' ? null : Number(target.value),
        }),
    },
    events: ['onFocus', 'onBlur'],
    presets: {
        Error: { value: 12, error: true, errorMessage: 'Use 10 or fewer.' },
    },
    previewWidth: '320px',
    code: controlledCode('value', 'onChange', {
        type: 'number | null',
        onChange:
            "({ target }) =>\n    setValue(target.value === '' ? null : Number(target.value))",
    }),
})
