import type { InputHTMLAttributes } from 'react'
import { SearchInput, type SearchInputProps } from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<
    SearchInputProps,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'SearchInput',
    component: SearchInput,
    initial: {
        value: '',
        placeholder: 'Search by order ID',
        'aria-label': 'Search orders',
        leftSlot: 'icon',
    },
    defaults: { allowClear: true },
    controls: {
        ...texts('Content', ['placeholder', 'aria-label']),
        value: text('State'),
        ...toggles('State', ['error', 'disabled']),
        ...toggles('Behaviour', ['allowClear']),
        leftSlot: slot('Slots'),
        rightSlot: slot('Slots'),
        clearIcon: slot('Slots'),
    },
    bind: {
        onChange: (event) => ({ value: event.target.value }),
        onClear: () => ({ value: '' }),
    },
    events: ['onFocus', 'onBlur'],
    presets: { Error: { error: true } },
    previewWidth: '360px',
    code: controlledCode('value', 'onChange', {
        onChange: '(event) => setValue(event.target.value)',
    }),
})
