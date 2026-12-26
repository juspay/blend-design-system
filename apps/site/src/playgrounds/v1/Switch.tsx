import {
    Switch,
    SwitchSize,
    type SwitchProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    omit,
    options,
    slot,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<SwitchProps>({
    name: 'Switch',
    component: Switch,
    initial: {
        checked: false,
        label: 'Live mode',
        subtext: 'Accept real payments',
    },
    defaults: { size: SwitchSize.MEDIUM },
    controls: {
        ...texts('Content', ['label', 'subtext']),
        size: options('Appearance', { SwitchSize }),
        ...toggles('State', ['checked', 'disabled', 'required', 'error']),
        slot: slot('Slots'),
        maxLength: json('Data'),
        defaultChecked: omit('The uncontrolled version of checked.'),
        name: omit('The form field name. It has no visible effect.'),
        value: omit('The form field value. It has no visible effect.'),
    },
    bind: { onChange: (checked) => ({ checked }) },
    presets: { Error: { error: true } },
    code: controlledCode('checked', 'onChange'),
})
