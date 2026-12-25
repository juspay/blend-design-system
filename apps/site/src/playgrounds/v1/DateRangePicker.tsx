import {
    DateRangePicker,
    DateRangePickerSize,
    DateRangePreset,
    type DateRangePickerProps,
} from '@juspay/blend-design-system'
import {
    choices,
    date,
    definePlayground,
    json,
    numbers,
    omit,
    options,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { MONDAY_COUNTS, NO_WEEKENDS } from '../dates'
import { IGNORED } from '../data'

const TWO_PRESETS = {
    value: [
        DateRangePreset.LAST_7_DAYS,
        {
            id: 'launch-week',
            label: 'Launch week',
            getDateRange: () => ({
                startDate: new Date(2026, 5, 1),
                endDate: new Date(2026, 5, 7),
            }),
        },
    ],
    code: `[
    DateRangePreset.LAST_7_DAYS,
    {
        id: 'launch-week',
        label: 'Launch week',
        getDateRange: () => ({
            startDate: new Date(2026, 5, 1),
            endDate: new Date(2026, 5, 7),
        }),
    },
]`,
    imports: ['DateRangePreset'],
}

export default definePlayground<DateRangePickerProps>({
    name: 'DateRangePicker',
    component: DateRangePicker,
    initial: {},
    defaults: {
        size: DateRangePickerSize.MEDIUM,
        granularity: 'day',
        showDateInput: true,
        showDateTimePicker: true,
        showPresets: true,
        useDrawerOnMobile: true,
        maxMenuHeight: 250,
    },
    controls: {
        ...texts('Content', ['placeholder', 'dateFormat']),
        size: options('Appearance', { DateRangePickerSize }),
        ...toggles('State', ['isDisabled']),
        granularity: options('Behaviour', ['day', 'month']),
        ...toggles('Behaviour', [
            'showPresets',
            'showDateInput',
            'showDateTimePicker',
            'allowSingleDateSelection',
            'isSingleDatePicker',
            'disableFutureDates',
            'disablePastDates',
            'hideFutureDates',
            'hidePastDates',
            'useDrawerOnMobile',
            'skipQuickFiltersOnMobile',
        ]),
        minDate: date('Behaviour'),
        maxDate: date('Behaviour'),
        ...numbers('Behaviour', ['maxRangeDays', 'maxYearOffset']),
        timezone: options('Behaviour', [
            'Asia/Kolkata',
            'Europe/London',
            'America/New_York',
        ]),
        ...numbers('Layout', ['maxMenuHeight']),
        customDisableDates: choices('Behaviour', {
            'No weekends': NO_WEEKENDS,
        }),
        renderDay: choices('Slots', { 'Counts on Mondays': MONDAY_COUNTS }),
        customPresets: choices('Behaviour', {
            'Two custom presets': TWO_PRESETS,
        }),
        customRangeConfig: json('Data'),
        popoverConfig: json('Data'),
        value: omit('Pick a range in the preview. The picker keeps it.'),
        showPreset: omit('An older version of showPresets.'),
        triggerElement: omit('Takes a whole element in place of the trigger.'),
        formatConfig: omit('A more detailed version of dateFormat.'),
        triggerConfig: omit('Takes a function that draws the trigger.'),
        icon: omit(IGNORED),
    },
    events: ['onChange', 'onPresetSelection', 'onVisibleMonthsChange'],
    presets: {
        'No weekends': { customDisableDates: NO_WEEKENDS.value },
        'Counts on days': { renderDay: MONDAY_COUNTS.value },
        'Custom presets': { customPresets: TWO_PRESETS.value },
        'Fixed five days': { customRangeConfig: { fixedDayRange: 5 } },
        'Past dates only': { disableFutureDates: true },
        Months: { granularity: 'month' },
        'No presets': { showPresets: false },
    },
})
