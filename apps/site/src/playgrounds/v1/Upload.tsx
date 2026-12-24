import {
    Upload,
    UploadState,
    type UploadProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    list,
    number,
    omit,
    options,
    slot,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'

const DRAGGING = 'Upload sets this while you drag a file over it.'
const FILES = 'Holds File objects. Drop a file on the preview instead.'

export default definePlayground<UploadProps>({
    name: 'Upload',
    component: Upload,
    initial: {
        label: 'KYC document',
        description: 'PDF or PNG, up to 5 MB',
        accept: ['.pdf', '.png'],
        maxSize: 5 * 1024 * 1024,
    },
    defaults: { state: UploadState.IDLE, progressSpeed: 200 },
    controls: {
        ...texts('Content', [
            'label',
            'subLabel',
            'description',
            'errorText',
            'helpIconHintText',
            'browseFilesText',
            'replaceFileText',
        ]),
        state: options('State', { UploadState }),
        ...toggles('State', ['disabled', 'required']),
        ...toggles('Behaviour', ['multiple']),
        accept: list('Behaviour'),
        maxSize: number('Behaviour', { min: 0 }),
        maxFiles: number('Behaviour', { min: 1 }),
        progressSpeed: number('Behaviour', { min: 0, step: 100 }),
        children: slot('Slots'),
        value: omit(FILES),
        uploadingFiles: omit(FILES),
        uploadedFiles: omit(FILES),
        failedFiles: omit(FILES),
        isDragActive: omit(DRAGGING),
        isDragAccept: omit(DRAGGING),
        isDragReject: omit(DRAGGING),
        validator: omit('Takes a function that checks each file.'),
        actionSlot: omit(IGNORED),
        enforceFileTypeConsistency: omit(IGNORED),
    },
    events: [
        'onChange',
        'onDrop',
        'onDropAccepted',
        'onDropRejected',
        'onFileRemove',
        'onReplaceFile',
        'onStateChange',
    ],
    presets: {
        Multiple: { multiple: true, maxFiles: 5 },
        Error: { state: UploadState.ERROR, errorText: 'Upload failed.' },
    },
    previewWidth: '520px',
})
