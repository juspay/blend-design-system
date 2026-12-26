import type { InputHTMLAttributes } from 'react'
import { OTPInputV2, type OTPInputV2Props } from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    number,
    omit,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    OTPInputV2Props,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'OTPInputV2',
    component: OTPInputV2,
    initial: {
        label: 'Verification code',
        hintText: 'Enter the 6-digit code we sent you.',
        value: '',
    },
    defaults: { length: 6 },
    controls: {
        ...texts('Content', [
            'label',
            'sublabel',
            'hintText',
            'helpIconHintText',
            'errorMessage',
        ]),
        value: text('State'),
        ...toggles('State', ['error', 'disabled', 'required']),
        length: number('Behaviour', { min: 1, max: 10 }),
        autoFocus: omit('Only takes effect when the input first appears.'),
        form: omit('The id of a form elsewhere on the page.'),
    },
    bind: { onChange: (value) => ({ value }) },
    presets: {
        Error: {
            value: '123456',
            error: true,
            errorMessage: 'That code has expired.',
        },
        'Four digits': { length: 4 },
    },
    code: controlledCode('value', 'onChange'),
})
