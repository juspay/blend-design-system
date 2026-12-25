import {
    StatCardV2,
    StatCardV2ArrowDirection,
    StatCardV2ChangeType,
    StatCardV2Variant,
    type StatCardV2Props,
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
} from '../../engine/definePlayground'

export default definePlayground<StatCardV2Props>({
    name: 'StatCardV2',
    component: StatCardV2,
    initial: {
        title: 'Success rate',
        value: '98.2%',
        subtitle: 'Last 24 hours',
        change: {
            value: '1.4%',
            changeType: StatCardV2ChangeType.INCREASE,
            arrowDirection: StatCardV2ArrowDirection.UP,
        },
        maxWidth: '320px',
    },
    defaults: { variant: StatCardV2Variant.NUMBER, showBorder: true },
    controls: {
        ...texts('Content', [
            'title',
            'value',
            'subtitle',
            'helpIconText',
            'valueTooltip',
        ]),
        variant: options('Appearance', { StatCardV2Variant }),
        showBorder: toggle('Appearance'),
        progressValue: number('State', { min: 0, max: 100 }),
        skeleton: toggle('State', {
            as: (show) => ({ show, variant: 'pulse' as const }),
            asCode: (code) => `{ show: ${code}, variant: 'pulse' }`,
        }),
        ...texts('Layout', ['width', 'minWidth', 'maxWidth', 'height']),
        titleIcon: slot('Slots'),
        actionIcon: slot('Slots'),
        change: json('Data', {
            enums: {
                changeType: { StatCardV2ChangeType },
                arrowDirection: { StatCardV2ArrowDirection },
            },
        }),
        options: json('Data'),
        dropdownProps: omit('Takes the props of a whole SingleSelect.'),
    },
    presets: {
        Chart: {
            variant: StatCardV2Variant.CHART,
            options: {
                series: [
                    {
                        type: 'line',
                        name: 'Success rate',
                        data: [96.1, 96.8, 97.4, 97.1, 98.2],
                    },
                ],
            },
        },
        Progress: {
            variant: StatCardV2Variant.PROGRESS_BAR,
            title: 'Quota used',
            value: '64%',
            progressValue: 64,
            change: undefined,
        },
    },
    previewWidth: '320px',
})
