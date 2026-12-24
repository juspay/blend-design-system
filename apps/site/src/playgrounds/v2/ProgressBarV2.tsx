import {
    ProgressBarV2,
    ProgressBarV2Appearance,
    ProgressBarV2Size,
    ProgressBarV2Variant,
    type ProgressBarV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    number,
    options,
    text,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<ProgressBarV2Props>({
    name: 'ProgressBarV2',
    component: ProgressBarV2,
    initial: { value: 64, 'aria-label': 'Export', showLabel: true },
    defaults: {
        size: ProgressBarV2Size.MD,
        variant: ProgressBarV2Variant.LINEAR,
        appearance: ProgressBarV2Appearance.SOLID,
        min: 0,
        max: 100,
    },
    controls: {
        'aria-label': text('Content'),
        showLabel: toggle('Content'),
        size: options('Appearance', { ProgressBarV2Size }),
        variant: options('Appearance', { ProgressBarV2Variant }),
        appearance: options('Appearance', { ProgressBarV2Appearance }),
        value: number('State'),
        min: number('Behaviour'),
        max: number('Behaviour'),
    },
    presets: {
        Circular: { variant: ProgressBarV2Variant.CIRCULAR },
        Segmented: { appearance: ProgressBarV2Appearance.SEGMENTED },
    },
    previewWidth: '360px',
})
