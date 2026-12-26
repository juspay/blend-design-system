import type { InputHTMLAttributes } from 'react'
import {
    RadioV2,
    SelectorV2Size,
    type RadioV2Props,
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
    RadioV2Props,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'RadioV2',
    component: RadioV2,
    initial: {
        checked: false,
        name: 'refund-speed',
        label: 'Instant refund',
        subLabel: 'Arrives in minutes',
    },
    defaults: { size: SelectorV2Size.MD },
    controls: {
        ...texts('Content', ['label', 'subLabel']),
        size: options('Appearance', { SelectorV2Size }),
        ...toggles('State', ['checked', 'disabled', 'required', 'error']),
        ...texts('Behaviour', ['name', 'value']),
        slot: slotObject('Slots'),
        maxLength: json('Data'),
    },
    bind: {
        onCheckedChange: (event) => ({ checked: event.target.checked }),
    },
    presets: { Error: { error: true } },
    code: controlledCode('checked', 'onCheckedChange', {
        onChange: '(event) => setChecked(event.target.checked)',
    }),
})
