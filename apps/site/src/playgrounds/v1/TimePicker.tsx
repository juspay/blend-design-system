import {
    TimePicker,
    TimePickerSize,
    type TimePickerProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    number,
    omit,
    options,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<TimePickerProps>({
    name: 'TimePicker',
    component: TimePicker,
    initial: { value: { hours: 14, minutes: 30, seconds: 0 } },
    defaults: { size: TimePickerSize.MEDIUM, format: '12h', minuteStep: 1 },
    controls: {
        ...texts('Content', ['placeholder', 'errorMessage', 'aria-label']),
        size: options('Appearance', { TimePickerSize }),
        ...toggles('State', ['error', 'disabled']),
        format: options('Behaviour', ['12h', '24h']),
        minuteStep: number('Behaviour', { min: 1, max: 30 }),
        ...toggles('Behaviour', ['showSeconds']),
        value: json('Data'),
        minTime: json('Data'),
        maxTime: json('Data'),
        name: omit('The form field name. It has no visible effect.'),
    },
    bind: { onChange: (value) => ({ value }) },
    presets: {
        'Office hours': {
            minuteStep: 15,
            minTime: { hours: 9, minutes: 0, seconds: 0 },
            maxTime: { hours: 18, minutes: 0, seconds: 0 },
        },
        '24-hour': { format: '24h' },
        Error: { error: true, errorMessage: 'Choose a time.' },
    },
    code: {
        ...controlledCode('value', 'onChange', {
            type: 'TimeValue | undefined',
        }),
        imports: ['type TimeValue'],
    },
})
