import type { TextareaHTMLAttributes } from 'react'
import {
    InputSizeV2,
    TextAreaV2,
    type TextAreaV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    errorMessage,
    number,
    omit,
    options,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    TextAreaV2Props,
    TextareaHTMLAttributes<HTMLTextAreaElement>
>({
    name: 'TextAreaV2',
    component: TextAreaV2,
    initial: {
        value: '',
        label: 'Refund reason',
        placeholder: 'What went wrong?',
    },
    defaults: { size: InputSizeV2.MD, rows: 3, resize: 'none' },
    controls: {
        ...texts('Content', [
            'label',
            'sublabel',
            'placeholder',
            'hintText',
            'helpIconText',
        ]),
        value: text('State', { isLong: true }),
        size: options('Appearance', { InputSizeV2 }),
        error: errorMessage('State'),
        ...toggles('State', ['disabled', 'required']),
        rows: number('Layout', { min: 1 }),
        resize: options('Layout', [
            'none',
            'both',
            'horizontal',
            'vertical',
            'block',
            'inline',
        ]),
        autoFocus: omit('Only takes effect when the input first appears.'),
    },
    bind: { onChange: (event) => ({ value: event.target.value }) },
    events: ['onFocus', 'onBlur'],
    presets: { Error: { error: 'Add a reason to continue.' } },
    previewWidth: '420px',
    code: controlledCode('value', 'onChange', {
        onChange: '(event) => setValue(event.target.value)',
    }),
})
