import {
    AxisIntervalType,
    AxisType,
    ChartLegendPosition,
    Charts,
    ChartType,
    LegendsChangeType,
    type ChartsProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    list,
    number,
    omit,
    options,
    slot,
    texts,
    toggle,
    toggles,
} from '../../engine/definePlayground'

const PAYMENTS = [
    { day: 'Mon', upi: 420, cards: 240 },
    { day: 'Tue', upi: 510, cards: 310 },
    { day: 'Wed', upi: 380, cards: 290 },
    { day: 'Thu', upi: 640, cards: 350 },
    { day: 'Fri', upi: 720, cards: 410 },
]

const data = PAYMENTS.map(({ day, upi, cards }) => ({
    name: day,
    data: {
        UPI: { primary: { label: 'UPI', val: upi } },
        Cards: { primary: { label: 'Cards', val: cards } },
    },
}))

export default definePlayground<ChartsProps>({
    name: 'Charts',
    component: Charts,
    initial: { data, chartHeaderSlot: 'Payments this week', height: 260 },
    defaults: {
        chartType: ChartType.LINE,
        legendPosition: ChartLegendPosition.TOP,
        showHeader: true,
        showCollapseIcon: true,
        isExpanded: true,
        chartName: 'Chart',
    },
    controls: {
        ...texts('Content', ['chartHeaderSlot', 'chartName']),
        chartType: options('Appearance', { ChartType }),
        legendPosition: options('Appearance', { ChartLegendPosition }),
        ...toggles('Appearance', [
            'showHeader',
            'showCollapseIcon',
            'showAllLegends',
            'stackedLegends',
        ]),
        ...toggles('State', ['isExpanded']),
        skeleton: toggle('State', {
            as: (show) => ({ show, variant: 'pulse' as const }),
            asCode: (code) => `{ show: ${code}, variant: 'pulse' }`,
        }),
        lineSeriesKeys: list('Behaviour'),
        height: number('Layout', { min: 0 }),
        barsize: number('Layout', { min: 1 }),
        slot1: slot('Slots'),
        slot2: slot('Slots'),
        slot3: slot('Slots'),
        data: json('Data'),
        colors: json('Data'),
        xAxis: json('Data', {
            enums: { type: { AxisType }, interval: { AxisIntervalType } },
        }),
        yAxis: json('Data', {
            enums: { type: { AxisType }, interval: { AxisIntervalType } },
        }),
        noData: json('Data'),
        legends: json('Data'),
        stackedLegendsData: json('Data', {
            enums: { changeType: { LegendsChangeType } },
        }),
        tooltip: omit('Takes functions that draw the tooltip.'),
        funnelConfig: omit('Only applies to a funnel chart.'),
        CustomizedDot: omit('Takes a component that draws each point.'),
    },
    bind: { onExpandedChange: (isExpanded) => ({ isExpanded }) },
    presets: {
        Bars: { chartType: ChartType.BAR },
        Area: { chartType: ChartType.AREA },
        Pie: { chartType: ChartType.PIE },
    },
    previewWidth: '100%',
})
