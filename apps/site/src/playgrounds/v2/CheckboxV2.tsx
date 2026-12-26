import type { ButtonHTMLAttributes } from 'react'
import {
    CheckboxV2,
    SelectorV2Size,
    type CheckboxV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    options,
    slotObject,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    CheckboxV2Props,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'CheckboxV2',
    component: CheckboxV2,
    initial: {
        checked: false,
        label: 'Email me settlement reports',
        subLabel: 'Sent every Monday',
    },
    defaults: { size: SelectorV2Size.MD },
    controls: {
        ...texts('Content', ['label', 'subLabel']),
        size: options('Appearance', { SelectorV2Size }),
        ...toggles('State', ['checked', 'disabled', 'required', 'error']),
        slot: slotObject('Slots'),
        maxLength: json('Data'),
    },
    bind: { onCheckedChange: (checked) => ({ checked }) },
    presets: {
        Indeterminate: { checked: 'indeterminate', label: 'Select all' },
        Error: { error: true, required: true, label: 'I accept the terms' },
    },
    code: controlledCode('checked', 'onCheckedChange', {
        type: "boolean | 'indeterminate'",
    }),
})
