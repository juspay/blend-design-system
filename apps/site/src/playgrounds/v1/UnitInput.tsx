import type { InputHTMLAttributes } from 'react'
import {
    UnitInput,
    UnitInputSize,
    UnitPosition,
    type UnitInputProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    number,
    options,
    slot,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    UnitInputProps,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'UnitInput',
    component: UnitInput,
    initial: {
        value: 4999,
        label: 'Amount',
        unit: '₹',
        unitPosition: UnitPosition.LEFT,
    },
    defaults: { size: UnitInputSize.MEDIUM, step: 1 },
    controls: {
        ...texts('Content', [
            'label',
            'sublabel',
            'unit',
            'placeholder',
            'hintText',
            'helpIconHintText',
            'errorMessage',
        ]),
        size: options('Appearance', { UnitInputSize }),
        value: number('State'),
        ...toggles('State', ['error', 'disabled', 'required']),
        min: number('Behaviour'),
        max: number('Behaviour'),
        step: number('Behaviour'),
        unitPosition: options('Layout', { UnitPosition }),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
    },
    bind: {
        onChange: ({ target }) => ({
            value: target.value === '' ? undefined : Number(target.value),
        }),
    },
    events: ['onFocus', 'onBlur'],
    presets: {
        Weight: {
            label: 'Weight',
            unit: 'kg',
            unitPosition: UnitPosition.RIGHT,
            value: 12,
        },
        Error: { error: true, errorMessage: 'Enter ₹1 or more.', value: 0 },
    },
    previewWidth: '320px',
    code: controlledCode('value', 'onChange', {
        type: 'number | undefined',
        onChange:
            "({ target }) =>\n    setValue(target.value === '' ? undefined : Number(target.value))",
    }),
})
