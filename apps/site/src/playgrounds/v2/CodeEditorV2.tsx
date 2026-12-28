import {
    CodeEditorV2,
    CodeEditorV2Variant,
    type CodeEditorV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    numbers,
    omit,
    options,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<CodeEditorV2Props>({
    name: 'CodeEditorV2',
    component: CodeEditorV2,
    initial: {
        value: "const order = await orders.create({\n    amount: 4999,\n    currency: 'INR',\n})",
        header: 'order.ts',
        language: 'typescript',
        height: '180px',
    },
    defaults: {
        variant: CodeEditorV2Variant.DEFAULT,
        isDiffUnchangedCollapsed: true,
        renderSideBySide: true,
        showLineNumbers: true,
        diffContextLines: 3,
        diffExpandChunk: 20,
    },
    controls: {
        value: text('Content', { isLong: true }),
        originalValue: text('Content', { isLong: true }),
        header: text('Content', {
            as: (title) => ({ title }),
            asCode: (code) => `{ title: ${code} }`,
        }),
        placeholder: text('Content'),
        variant: options('Appearance', { CodeEditorV2Variant }),
        language: options('Appearance', [
            'typescript',
            'javascript',
            'json',
            'css',
            'html',
            'markdown',
            'yaml',
            'python',
            'sql',
            'shell',
            'plaintext',
        ]),
        ...toggles('Appearance', ['showLineNumbers']),
        ...toggles('State', ['readOnly', 'disabled']),
        ...toggles('Behaviour', [
            'diff',
            'renderSideBySide',
            'isDiffUnchangedCollapsed',
        ]),
        ...numbers('Behaviour', ['diffContextLines', 'diffExpandChunk']),
        ...texts('Layout', [
            'width',
            'minWidth',
            'maxWidth',
            'height',
            'minHeight',
            'maxHeight',
        ]),
        autoFocus: omit('Only takes effect when the editor first appears.'),
    },
    bind: { onChange: (value) => ({ value }) },
    events: ['onFocus', 'onBlur'],
    presets: {
        Diff: {
            variant: CodeEditorV2Variant.DIFF,
            originalValue:
                "const order = await orders.create({\n    amount: 2999,\n    currency: 'INR',\n})",
        },
        'Read only': { readOnly: true },
    },
    previewWidth: '100%',
    code: controlledCode('value', 'onChange'),
})
