import type { TextareaHTMLAttributes } from 'react'
import { ChatInput, type ChatInputProps } from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    number,
    numbers,
    omit,
    slot,
    text,
    toggles,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'

export default definePlayground<
    ChatInputProps,
    TextareaHTMLAttributes<HTMLTextAreaElement>
>({
    name: 'ChatInput',
    component: ChatInput,
    initial: {
        value: '',
        placeholder: 'Ask about your payments',
        topQueries: [
            { id: 'failed', text: 'Why did payments fail today?' },
            { id: 'settled', text: 'When is my next settlement?' },
        ],
    },
    defaults: { autoResize: true, topQueriesMaxHeight: 200 },
    controls: {
        value: text('Content', { isLong: true }),
        placeholder: text('Content'),
        ...toggles('State', ['disabled']),
        maxLength: number('Behaviour', { min: 1 }),
        ...toggles('Behaviour', ['autoResize']),
        ...numbers('Layout', ['topQueriesMaxHeight']),
        slot1: slot('Slots'),
        slot2: slot('Slots'),
        attachButtonIcon: slot('Slots'),
        topQueries: json('Data'),
        attachedFiles: json('Data'),
        overflowMenuProps: omit('Takes the props of a whole Menu.'),
        voiceButtonIcon: omit(IGNORED),
        sendButtonIcon: omit(IGNORED),
    },
    bind: {
        onChange: (value) => ({ value }),
        onTopQuerySelect: ({ text: value }) => ({ value }),
    },
    events: ['onAttachFiles', 'onFileRemove', 'onFileClick'],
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
