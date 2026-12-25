import type { ComponentProps } from 'react'
import {
    Slider,
    SliderSize,
    SliderValueType,
    SliderVariant,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    number,
    omit,
    options,
    text,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<ComponentProps<typeof Slider>>({
    name: 'Slider',
    component: Slider,
    initial: { value: [40], 'aria-label': 'Traffic share' },
    defaults: {
        variant: SliderVariant.PRIMARY,
        size: SliderSize.MEDIUM,
        labelPosition: 'top',
        min: 0,
        max: 100,
        step: 1,
        orientation: 'horizontal',
    },
    controls: {
        'aria-label': text('Content'),
        ...toggles('Content', ['showValueLabels']),
        variant: options('Appearance', { SliderVariant }),
        size: options('Appearance', { SliderSize }),
        labelPosition: options('Layout', ['top', 'bottom', 'inline']),
        orientation: options('Layout', ['horizontal', 'vertical']),
        ...toggles('State', ['disabled']),
        min: number('Behaviour'),
        max: number('Behaviour'),
        step: number('Behaviour', { min: 1 }),
        minStepsBetweenThumbs: number('Behaviour', { min: 0 }),
        ...toggles('Behaviour', ['inverted']),
        valueFormat: options(
            'Content',
            { SliderValueType },
            {
                as: (type) => ({ type }),
                asCode: (code) => `{ type: ${code} }`,
            }
        ),
        value: json('Data'),
        defaultValue: omit('The uncontrolled version of value.'),
        name: omit('The form field name. It has no visible effect.'),
        form: omit('The id of a form elsewhere on the page.'),
        asChild: omit('Merges the root into your own element.'),
    },
    bind: { onValueChange: (value) => ({ value }) },
    events: ['onValueCommit'],
    presets: {
        Range: { value: [20, 80], showValueLabels: true },
        Percentage: {
            valueFormat: SliderValueType.PERCENTAGE,
            showValueLabels: true,
        },
    },
    previewWidth: '360px',
    code: controlledCode('value', 'onValueChange'),
})
