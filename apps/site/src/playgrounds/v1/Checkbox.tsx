import {
    Checkbox,
    CheckboxSize,
    type CheckboxProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    omit,
    options,
    slot,
    text,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<CheckboxProps>({
    name: 'Checkbox',
    component: Checkbox,
    initial: {
        checked: false,
        children: 'Email me settlement reports',
        subtext: 'Sent every Monday',
    },
    defaults: { size: CheckboxSize.MEDIUM },
    controls: {
        children: text('Content'),
        subtext: text('Content'),
        size: options('Appearance', { CheckboxSize }),
        ...toggles('State', ['checked', 'disabled', 'required', 'error']),
        slot: slot('Slots'),
        maxLength: json('Data'),
        label: omit('Only sets a test attribute. Pass the label as children.'),
        defaultChecked: omit('The uncontrolled version of checked.'),
        name: omit('The form field name. It has no visible effect.'),
    },
    bind: { onCheckedChange: (checked) => ({ checked }) },
    presets: {
        Indeterminate: { checked: 'indeterminate', children: 'Select all' },
        Error: { error: true, required: true, children: 'I accept the terms' },
    },
    code: controlledCode('checked', 'onCheckedChange', {
        type: "boolean | 'indeterminate'",
    }),
})
