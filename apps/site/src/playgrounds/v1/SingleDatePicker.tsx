import {
    DateRangePickerSize,
    SingleDatePicker,
    type SingleDatePickerProps,
} from '@juspay/blend-design-system'
import {
    choices,
    date,
    definePlayground,
    json,
    omit,
    options,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { MONDAY_COUNTS, NO_WEEKENDS } from '../dates'

export default definePlayground<SingleDatePickerProps>({
    name: 'SingleDatePicker',
    component: SingleDatePicker,
    initial: {},
    defaults: {
        size: DateRangePickerSize.MEDIUM,
        granularity: 'day',
        timeFormat: '12h',
    },
    controls: {
        ...texts('Content', ['placeholder', 'dateFormat', 'errorMessage']),
        size: options('Appearance', { DateRangePickerSize }),
        value: date('State'),
        ...toggles('State', ['error', 'disabled']),
        granularity: options('Behaviour', ['day', 'month', 'year']),
        ...toggles('Behaviour', ['showTime', 'showSeconds', 'allowClear']),
        timeFormat: options('Behaviour', ['12h', '24h']),
        minDate: date('Behaviour'),
        maxDate: date('Behaviour'),
        timezone: options('Behaviour', [
            'Asia/Kolkata',
            'Europe/London',
            'America/New_York',
        ]),
        disableDates: choices('Behaviour', { 'No weekends': NO_WEEKENDS }),
        renderDay: choices('Slots', { 'Counts on Mondays': MONDAY_COUNTS }),
        popoverConfig: json('Data'),
        formatConfig: omit('A more detailed version of dateFormat.'),
        triggerConfig: omit('Takes a function that draws the trigger.'),
    },
    bind: { onChange: (value) => ({ value }) },
    events: ['onVisibleMonthsChange'],
    presets: {
        'No weekends': { disableDates: NO_WEEKENDS.value },
        'With time': { showTime: true, allowClear: true },
        Month: { granularity: 'month' },
        Error: { error: true, errorMessage: 'Choose a date.' },
    },
    code: {
        setup: ({ value }) =>
            `const [date, setDate] = useState<Date | undefined>(${value('value') ?? ''})`,
        props: { value: 'date', onChange: 'setDate' },
    },
})
