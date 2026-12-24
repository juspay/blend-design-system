import type { TextareaHTMLAttributes } from 'react'
import { TextArea, type TextAreaProps } from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    number,
    omit,
    options,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'

export default definePlayground<
    TextAreaProps,
    TextareaHTMLAttributes<HTMLTextAreaElement>
>({
    name: 'TextArea',
    component: TextArea,
    initial: {
        value: '',
        label: 'Refund reason',
        placeholder: 'What went wrong?',
    },
    defaults: { rows: 3, resize: 'none' },
    controls: {
        ...texts('Content', [
            'label',
            'sublabel',
            'placeholder',
            'hintText',
            'helpIconHintText',
            'errorMessage',
        ]),
        value: text('State', { isLong: true }),
        ...toggles('State', ['error', 'disabled', 'required']),
        rows: number('Layout', { min: 1 }),
        cols: number('Layout', { min: 1 }),
        resize: options('Layout', [
            'none',
            'both',
            'horizontal',
            'vertical',
            'block',
            'inline',
        ]),
        wrap: options('Layout', ['pre-wrap', 'nowrap', 'pre']),
        autoFocus: omit('Only takes effect when the input first appears.'),
        helpIconText: omit(IGNORED),
    },
    bind: { onChange: (event) => ({ value: event.target.value }) },
    events: ['onFocus', 'onBlur'],
    presets: {
        Error: { error: true, errorMessage: 'Add a reason to continue.' },
    },
    previewWidth: '420px',
    code: controlledCode('value', 'onChange', {
        onChange: '(event) => setValue(event.target.value)',
    }),
})
