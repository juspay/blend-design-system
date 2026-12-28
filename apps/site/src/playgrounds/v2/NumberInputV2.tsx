import type { InputHTMLAttributes } from 'react'
import {
    InputSizeV2,
    NumberInputV2,
    NumberInputV2Direction,
    type NumberInputV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    errorMessage,
    number,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    NumberInputV2Props,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'NumberInputV2',
    component: NumberInputV2,
    initial: {
        label: 'Retry attempts',
        hintText: 'Between 0 and 10.',
        value: 3,
        min: 0,
        max: 10,
    },
    defaults: {
        size: InputSizeV2.MD,
        unitDirection: NumberInputV2Direction.RIGHT,
        step: 1,
    },
    controls: {
        label: text('Content', {
            as: (label) => ({ text: label }),
            asCode: (code) => `{ text: ${code} }`,
        }),
        ...texts('Content', [
            'hintText',
            'helpIconText',
            'placeholder',
            'unit',
        ]),
        size: options('Appearance', { InputSizeV2 }),
        unitDirection: options('Appearance', { NumberInputV2Direction }),
        value: number('State'),
        error: errorMessage('State'),
        ...toggles('State', ['disabled', 'required']),
        min: number('Behaviour'),
        max: number('Behaviour'),
        step: number('Behaviour'),
        ...toggles('Behaviour', ['preventNegative']),
        slot: slot('Slots', {
            as: (left) => ({ left }),
            asCode: (code) => `{ left: ${code} }`,
        }),
        name: omit('The form field name. It has no visible effect.'),
    },
    bind: {
        onChange: ({ target }) => ({
            value: target.value === '' ? null : Number(target.value),
        }),
    },
    events: ['onFocus', 'onBlur'],
    presets: {
        'With unit': { label: 'Fee', unit: '%', value: 2, max: 100 },
        Error: { value: 12, error: 'Use 10 or fewer.' },
    },
    previewWidth: '320px',
    code: controlledCode('value', 'onChange', {
        type: 'number | null',
        onChange:
            "({ target }) =>\n    setValue(target.value === '' ? null : Number(target.value))",
    }),
})
