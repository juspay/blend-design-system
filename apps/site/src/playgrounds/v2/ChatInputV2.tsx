import type { TextareaHTMLAttributes } from 'react'
import { ChatInputV2, type ChatInputV2Props } from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    number,
    slot,
    text,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<
    ChatInputV2Props,
    TextareaHTMLAttributes<HTMLTextAreaElement>
>({
    name: 'ChatInputV2',
    component: ChatInputV2,
    initial: {
        value: '',
        placeholder: 'Ask about your payments',
        'aria-label': 'Ask about your payments',
        topQueries: [
            { id: 'failed', text: 'Why did payments fail today?' },
            { id: 'settled', text: 'When is my next settlement?' },
        ],
    },
    defaults: { topQueriesMaxHeight: 200 },
    controls: {
        value: text('Content', { isLong: true }),
        placeholder: text('Content'),
        'aria-label': text('Content'),
        disabled: toggle('State'),
        topQueriesMaxHeight: number('Layout', { min: 0 }),
        textareaMaxHeight: number('Layout', { min: 0 }),
        topContent: slot('Slots'),
        secondaryAction: slot('Slots'),
        topQueries: json('Data'),
        attachedFiles: json('Data'),
    },
    bind: {
        onChange: (value) => ({ value }),
        onTopQuerySelect: ({ text: value }) => ({ value }),
    },
    events: [
        'onAttachFiles',
        'onFileRemove',
        'onFileClick',
        'onSecondaryActionClick',
        'onEnter',
    ],
    presets: {
        'With files': {
            attachedFiles: [
                { id: '1', name: 'settlement.pdf', type: 'pdf' },
                { id: '2', name: 'refunds.csv', type: 'csv' },
            ],
        },
    },
    previewWidth: '640px',
    code: controlledCode('value', 'onChange'),
})
