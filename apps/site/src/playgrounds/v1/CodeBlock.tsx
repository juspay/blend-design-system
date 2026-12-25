import {
    CodeBlock,
    CodeBlockVariant,
    DiffLineType,
    type CodeBlockProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    numbers,
    options,
    slot,
    text,
    toggles,
} from '../../engine/definePlayground'

const unchanged = (from: number) =>
    Array.from({ length: 20 }, (_, index) => ({
        content: `step(${from + index})`,
        type: DiffLineType.UNCHANGED,
    }))

/** One change in 40 lines, so the unchanged lines around it collapse. */
const LONG_DIFF = [
    ...unchanged(1),
    { content: 'retry(1)', type: DiffLineType.REMOVED },
    { content: 'retry(3)', type: DiffLineType.ADDED },
    ...unchanged(21),
]

export default definePlayground<CodeBlockProps>({
    name: 'CodeBlock',
    component: CodeBlock,
    initial: {
        code: "const order = await orders.create({\n    amount: 4999,\n    currency: 'INR',\n})",
        header: 'order.ts',
        language: 'typescript',
    },
    defaults: {
        variant: CodeBlockVariant.DEFAULT,
        showLineNumbers: true,
        showHeader: true,
        showCopyButton: true,
        isDiffUnchangedCollapsed: true,
        diffContextLines: 3,
        diffExpandChunk: 20,
    },
    controls: {
        code: text('Content', { isLong: true }),
        header: text('Content'),
        variant: options('Appearance', { CodeBlockVariant }),
        language: options('Appearance', [
            'typescript',
            'javascript',
            'tsx',
            'jsx',
            'json',
            'css',
            'html',
            'markdown',
            'yaml',
            'python',
            'rust',
            'haskell',
        ]),
        ...toggles('Appearance', [
            'showHeader',
            'showLineNumbers',
            'showCopyButton',
        ]),
        ...toggles('Behaviour', ['autoFormat', 'isDiffUnchangedCollapsed']),
        ...numbers('Behaviour', ['diffContextLines', 'diffExpandChunk']),
        maxHeight: text('Layout'),
        headerLeftSlot: slot('Slots'),
        headerRightSlot: slot('Slots'),
        diffLines: json('Data', { enums: { type: { DiffLineType } } }),
    },
    presets: {
        'Long diff': { variant: CodeBlockVariant.DIFF, diffLines: LONG_DIFF },
        Diff: {
            variant: CodeBlockVariant.DIFF,
            diffLines: [
                {
                    content: 'const order = await orders.create({',
                    type: DiffLineType.UNCHANGED,
                },
                { content: '    amount: 2999,', type: DiffLineType.REMOVED },
                { content: '    amount: 4999,', type: DiffLineType.ADDED },
                { content: '})', type: DiffLineType.UNCHANGED },
            ],
        },
    },
    previewWidth: '100%',
})
