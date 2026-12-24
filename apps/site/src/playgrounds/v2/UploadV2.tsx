import { useState, type InputHTMLAttributes } from 'react'
import {
    InputSizeV2,
    UploadV2,
    UploadV2State,
    type UploadFileV2,
    type UploadV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    errorMessage,
    list,
    number,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

/** Keeps the chosen files, which cannot be typed into a control. */
const UploadWithFiles = ({ onChange, ...props }: UploadV2Props) => {
    const [files, setFiles] = useState<UploadFileV2[]>([])
    return (
        <UploadV2
            {...props}
            files={files}
            onChange={(next) => {
                setFiles(next)
                onChange?.(next)
            }}
        />
    )
}

export default definePlayground<
    UploadV2Props,
    InputHTMLAttributes<HTMLInputElement>
>({
    name: 'UploadV2',
    component: UploadWithFiles,
    initial: {
        label: 'KYC document',
        description: 'PDF or PNG, up to 5 MB',
        acceptedFileTypes: ['.pdf', '.png'],
        maxSize: 5 * 1024 * 1024,
    },
    defaults: {
        multiple: true,
        state: UploadV2State.IDLE,
        size: InputSizeV2.MD,
    },
    controls: {
        ...texts('Content', [
            'label',
            'subLabel',
            'description',
            'hintText',
            'errorText',
            'helpIconText',
            'uploadHeaderText',
            'browseFilesText',
            'replaceFileText',
        ]),
        size: options('Appearance', { InputSizeV2 }),
        state: options('State', { UploadV2State }),
        error: errorMessage('State'),
        ...toggles('State', ['disabled', 'required']),
        progressBarValue: number('State', { min: 0, max: 100 }),
        ...toggles('Behaviour', ['multiple']),
        acceptedFileTypes: list('Behaviour'),
        maxSize: number('Behaviour', { min: 0 }),
        maxFiles: number('Behaviour', { min: 1 }),
        progressBarMaxWidth: text('Layout'),
        slot: slot('Slots'),
        files: omit('Holds File objects. Drop a file on the preview instead.'),
    },
    events: ['onChange'],
    presets: {
        Uploading: {
            state: UploadV2State.UPLOADING,
            uploadHeaderText: 'Uploading pan-card.pdf',
            progressBarValue: 64,
        },
        Error: { error: 'Choose a PDF or PNG.' },
    },
    previewWidth: '520px',
    code: {
        imports: ['type UploadFileV2'],
        setup: 'const [files, setFiles] = useState<UploadFileV2[]>([])',
        props: { files: 'files', onChange: 'setFiles' },
    },
})
