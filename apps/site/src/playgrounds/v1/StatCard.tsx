import {
    AxisType,
    ChangeType,
    StatCard,
    StatCardArrowDirection,
    StatCardDirection,
    StatCardVariant,
    type StatCardProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    number,
    omit,
    options,
    slot,
    texts,
    toggle,
    toggles,
} from '../../engine/definePlayground'

const axis = { type: { AxisType } }

export default definePlayground<StatCardProps, object>({
    name: 'StatCard',
    component: StatCard,
    initial: {
        variant: StatCardVariant.NUMBER,
        title: 'Success rate',
        value: '98.2%',
        subtitle: 'Last 24 hours',
        change: {
            value: 1.4,
            valueType: ChangeType.INCREASE,
            arrowDirection: StatCardArrowDirection.UP,
        },
        maxWidth: '320px',
    },
    defaults: {
        direction: StatCardDirection.VERTICAL,
        dataDisplay: true,
        showBorder: true,
    },
    controls: {
        ...texts('Content', [
            'title',
            'value',
            'subtitle',
            'helpIconText',
            'valueTooltip',
        ]),
        variant: options('Appearance', { StatCardVariant }),
        valueFormatter: options('Appearance', { AxisType }),
        ...toggles('Appearance', ['showBorder', 'dataDisplay']),
        progressValue: number('State', { min: 0, max: 100 }),
        skeleton: toggle('State', {
            as: (show) => ({ show, variant: 'pulse' as const }),
            asCode: (code) => `{ show: ${code}, variant: 'pulse' }`,
        }),
        direction: options('Layout', { StatCardDirection }),
        ...texts('Layout', ['minWidth', 'maxWidth', 'height']),
        titleIcon: slot('Slots'),
        actionIcon: slot('Slots'),
        change: json('Data', {
            enums: {
                valueType: { ChangeType },
                arrowDirection: { StatCardArrowDirection },
            },
        }),
        chartData: json('Data'),
        xAxis: json('Data', { enums: axis }),
        yAxis: json('Data', { enums: axis }),
        dropdownProps: omit('Takes the props of a whole SingleSelect.'),
    },
    presets: {
        Line: {
            variant: StatCardVariant.LINE,
            chartData: [
                { name: 'Mon', value: 96.1 },
                { name: 'Tue', value: 96.8 },
                { name: 'Wed', value: 97.4 },
                { name: 'Thu', value: 97.1 },
                { name: 'Fri', value: 98.2 },
            ],
        },
        Progress: {
            variant: StatCardVariant.PROGRESS_BAR,
            title: 'Quota used',
            value: '64%',
            progressValue: 64,
            change: undefined,
        },
    },
    previewWidth: '320px',
})
