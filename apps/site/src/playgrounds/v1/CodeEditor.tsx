import {
    CodeEditor,
    CodeEditorVariant,
    type CodeEditorProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    omit,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<CodeEditorProps>({
    name: 'CodeEditor',
    component: CodeEditor,
    initial: {
        value: "const order = await orders.create({\n    amount: 4999,\n    currency: 'INR',\n})",
        header: 'order.ts',
        language: 'typescript',
        height: '180px',
    },
    defaults: {
        variant: CodeEditorVariant.DEFAULT,
        showLineNumbers: true,
        showHeader: true,
        showLeftIcon: true,
        showCopyButton: true,
    },
    controls: {
        value: text('Content', { isLong: true }),
        ...texts('Content', ['header', 'placeholder']),
        variant: options('Appearance', { CodeEditorVariant }),
        language: options('Appearance', [
            'typescript',
            'javascript',
            'json',
            'css',
            'html',
            'yaml',
            'python',
            'sql',
        ]),
        ...toggles('Appearance', [
            'showHeader',
            'showLineNumbers',
            'showLeftIcon',
            'showCopyButton',
        ]),
        ...toggles('State', ['readOnly', 'disabled']),
        ...texts('Layout', ['height', 'minHeight', 'maxHeight']),
        headerLeftSlot: slot('Slots'),
        headerRightSlot: slot('Slots'),
        autoFocus: omit('Only takes effect when the editor first appears.'),
    },
    bind: { onChange: (value) => ({ value }) },
    events: ['onFocus', 'onBlur'],
    presets: { 'Read only': { readOnly: true } },
    previewWidth: '100%',
    code: controlledCode('value', 'onChange'),
})
