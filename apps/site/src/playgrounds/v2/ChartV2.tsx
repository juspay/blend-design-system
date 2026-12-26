import {
    ChartV2,
    type ChartV2NoDataProps,
    type ChartV2Options,
    type ChartV2SkeletonProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    omit,
    showObject,
} from '../../engine/definePlayground'

/** Named here because HighchartsReact's own type accepts any prop. */
type Props = {
    options?: ChartV2Options
    skeleton?: ChartV2SkeletonProps
    noData?: ChartV2NoDataProps
    highcharts?: unknown
    immutable?: boolean
    allowChartUpdate?: boolean
    updateArgs?: unknown
}

const chart = (type: 'line' | 'column' | 'area'): ChartV2Options => ({
    chart: { type, height: 260 },
    title: { text: '' },
    xAxis: { categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
    yAxis: { title: { text: 'Success rate (%)' }, min: 90, max: 100 },
    series: [
        { type, name: 'UPI', data: [97.1, 97.8, 96.9, 98.2, 98.4] },
        { type, name: 'Cards', data: [94.2, 94.9, 95.3, 95.1, 96] },
    ],
})

export default definePlayground<Props>({
    name: 'ChartV2',
    component: ChartV2,
    initial: { options: chart('line') },
    controls: {
        skeleton: showObject('State'),
        options: json('Data'),
        noData: json('Data'),
        highcharts: omit('Swaps in your own Highcharts instance.'),
        immutable: omit('Rebuilds the chart on every change.'),
        allowChartUpdate: omit('Stops the chart from updating.'),
        updateArgs: omit('Arguments for Highcharts’ own update call.'),
    },
    presets: {
        Columns: { options: chart('column') },
        Area: { options: chart('area') },
        Sankey: {
            options: {
                chart: { type: 'sankey', height: 260 },
                title: { text: '' },
                series: [
                    {
                        type: 'sankey',
                        name: 'Payments',
                        keys: ['from', 'to', 'weight'],
                        data: [
                            ['UPI', 'HDFC', 60],
                            ['UPI', 'ICICI', 30],
                            ['Cards', 'HDFC', 25],
                            ['Cards', 'Axis', 20],
                        ],
                    },
                ],
            },
        },
        'No data': {
            options: { ...chart('line'), series: [] },
            noData: { title: 'No payments yet', subtitle: 'Check back later.' },
        },
    },
    previewWidth: '100%',
})
