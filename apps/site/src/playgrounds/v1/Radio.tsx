import { Radio, RadioSize, type RadioProps } from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<RadioProps>({
    name: 'Radio',
    component: Radio,
    initial: {
        checked: false,
        value: 'instant',
        children: 'Instant refund',
        subtext: 'Arrives in minutes',
    },
    defaults: { size: RadioSize.MEDIUM },
    controls: {
        children: text('Content'),
        subtext: text('Content'),
        size: options('Appearance', { RadioSize }),
        ...toggles('State', ['checked', 'disabled', 'required', 'error']),
        ...texts('Behaviour', ['name', 'value']),
        slot: slot('Slots'),
        maxLength: json('Data'),
        defaultChecked: omit('The uncontrolled version of checked.'),
    },
    bind: { onChange: (event) => ({ checked: event.target.checked }) },
    presets: { Error: { error: true } },
    code: controlledCode('checked', 'onChange', {
        onChange: '(event) => setChecked(event.target.checked)',
    }),
})
