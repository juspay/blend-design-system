import type { ButtonHTMLAttributes } from 'react'
import {
    SelectorV2Size,
    SwitchV2,
    type SwitchV2Props,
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
    SwitchV2Props,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'SwitchV2',
    component: SwitchV2,
    initial: {
        checked: false,
        label: 'Live mode',
        subLabel: 'Accept real payments',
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
    presets: { Error: { error: true } },
    code: controlledCode('checked', 'onCheckedChange'),
})
