/**
 * Compiles what the Code tab shows, against Blend's own types.
 *
 * Playgrounds write parts of their samples as plain strings, which TypeScript
 * cannot see. This prints a sample for every preset and for every control's
 * values, then type-checks them all in memory. Nothing is written to disk.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import ts from 'typescript'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))

/** Text that breaks JSX unless it is quoted and escaped properly. */
const AWKWARD_TEXT = 'say "hi", it\'s {x} \\ <b>'

/** Values to try for a control. JSON controls are covered by the presets. */
const getTrialValues = (control, slotNames) => {
    switch (control.kind) {
        case 'text':
            return ["It's", AWKWARD_TEXT, '']
        case 'number':
            return [1]
        case 'toggle':
            return [true, false]
        case 'options':
            return control.options.map(({ value }) => value)
        case 'slot':
            return slotNames
        case 'list':
            return [['a']]
        case 'date':
            return [new Date(0)]
        default:
            return []
    }
}

/** Some of Blend's dependencies expect a browser as soon as they load. */
const addBrowserGlobals = () => {
    const { window } = new JSDOM('', {
        url: 'http://localhost',
        pretendToBeVisual: true,
    })
    window.matchMedia = () => ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
    })
    window.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
    window.document.queryCommandSupported = () => false
    for (const name of Object.getOwnPropertyNames(window)) {
        if (!(name in globalThis)) globalThis[name] = window[name]
    }
    globalThis.window = window
}

const printSamples = async () => {
    addBrowserGlobals()
    const vite = await createServer({
        root,
        appType: 'custom',
        logLevel: 'error',
        server: { middlewareMode: true, hmr: false, ws: false },
        optimizeDeps: { noDiscovery: true },
    })
    try {
        const [catalog, values, printer, slots] = await Promise.all(
            [
                '/src/catalog.ts',
                '/src/engine/values.ts',
                '/src/engine/generateCode.ts',
                '/src/engine/slots.tsx',
            ].map((file) => vite.ssrLoadModule(file))
        )
        /** Each different sample, with a label that says where it came from. */
        const samples = new Map()
        for (const entry of catalog.CATALOG) {
            const playground = await catalog.loadPlayground(entry)
            const { initial, presets } = playground
            const add = (label, props) => {
                const code = printer.generateCode(playground, props)
                if (!samples.has(code)) {
                    samples.set(code, `${entry.set}/${entry.name}, ${label}`)
                }
            }
            add('as it opens', initial)
            for (const [name, props] of Object.entries(presets)) {
                add(`preset "${name}"`, { ...initial, ...props })
            }
            for (const [prop, control] of values.getFields(playground)) {
                const trials = getTrialValues(control, Object.keys(slots.SLOTS))
                for (const value of trials) {
                    add(
                        `${prop} = ${JSON.stringify(value)}`,
                        values.applyValues(playground, initial, {
                            [prop]: value,
                        })
                    )
                }
            }
        }
        return samples
    } finally {
        await vite.close()
    }
}

const typeCheck = (samples) => {
    const { config } = ts.readConfigFile(
        path.join(root, 'tsconfig.app.json'),
        ts.sys.readFile
    )
    const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root)
    const files = new Map(
        [...samples].map(([code, label], index) => [
            path.join(root, 'src', `sample-${index}.tsx`),
            { code, label },
        ])
    )
    const host = ts.createCompilerHost(options)
    const { fileExists, readFile, getSourceFile } = host
    host.fileExists = (file) => files.has(file) || fileExists(file)
    host.readFile = (file) => files.get(file)?.code ?? readFile(file)
    host.getSourceFile = (file, ...rest) =>
        files.has(file)
            ? ts.createSourceFile(file, files.get(file).code, ...rest)
            : getSourceFile(file, ...rest)

    const program = ts.createProgram([...files.keys()], options, host)
    return [...files].flatMap(([file, { code, label }]) => {
        const source = program.getSourceFile(file)
        const problems = [
            ...program.getSyntacticDiagnostics(source),
            ...program.getSemanticDiagnostics(source),
        ].map(({ messageText }) =>
            ts.flattenDiagnosticMessageText(messageText, '\n')
        )
        return problems.length > 0 ? [{ label, code, problems }] : []
    })
}

const samples = await printSamples()
if (samples.size === 0) throw new Error('No code samples were generated.')
const failures = typeCheck(samples)

if (failures.length > 0) {
    for (const { label, code, problems } of failures.slice(0, 10)) {
        console.error(`\n${label}\n${problems.join('\n')}\n\n${code}`)
    }
    console.error(`\n${failures.length} of ${samples.size} code samples fail.`)
    process.exit(1)
}
console.log(`All ${samples.size} code samples compile.`)
process.exit(0)
