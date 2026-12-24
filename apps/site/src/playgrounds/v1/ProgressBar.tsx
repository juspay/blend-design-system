import {
    ProgressBar,
    ProgressBarSize,
    ProgressBarType,
    ProgressBarVariant,
    type ProgressBarProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    number,
    options,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<ProgressBarProps>({
    name: 'ProgressBar',
    component: ProgressBar,
    initial: { value: 64, showLabel: true },
    defaults: {
        size: ProgressBarSize.MEDIUM,
        variant: ProgressBarVariant.SOLID,
        type: ProgressBarType.SOLID,
        min: 0,
        max: 100,
    },
    controls: {
        showLabel: toggle('Content'),
        size: options('Appearance', { ProgressBarSize }),
        variant: options('Appearance', { ProgressBarVariant }),
        type: options('Appearance', { ProgressBarType }),
        value: number('State'),
        min: number('Behaviour'),
        max: number('Behaviour'),
    },
    presets: {
        Circular: { variant: ProgressBarVariant.CIRCULAR },
        Segmented: { variant: ProgressBarVariant.SEGMENTED },
    },
    previewWidth: '360px',
})
