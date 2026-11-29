#!/usr/bin/env node
/**
 * smoke-test.js — End-to-end MCP server verification.
 *
 * Spawns the real MCP server as a subprocess, speaks JSON-RPC over stdio,
 * calls every tool, and cross-validates generated code against the manifest.
 * Writes scaffold outputs to ../apps/storybook/mcp-check/*.tsx for tsc.
 *
 * Run: node smoke-test.js
 */

import { spawn } from 'child_process'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

const manifest = JSON.parse(
    readFileSync(join(__dirname, 'manifest.json'), 'utf-8')
)

// ---------------------------------------------------------------------------
// Assertion helpers
// ---------------------------------------------------------------------------
let passed = 0
let failed = 0

function assert(cond, desc, reason = '') {
    if (cond) {
        console.log(`  \u2705 ${desc}`)
        passed++
    } else {
        console.log(`  \u274c ${desc}${reason ? ` \u2014 ${reason}` : ''}`)
        failed++
    }
}

// ---------------------------------------------------------------------------
// JSON-RPC client over stdio
// ---------------------------------------------------------------------------
const server = spawn('node', ['index.js'], {
    cwd: __dirname,
    stdio: ['pipe', 'pipe', 'pipe'],
})

let buf = ''
let msgId = 0
const pending = new Map()

server.stdout.on('data', (chunk) => {
    buf += chunk.toString()
    let idx
    while ((idx = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, idx).trim()
        buf = buf.slice(idx + 1)
        if (!line) continue
        try {
            const msg = JSON.parse(line)
            if (msg.id != null && pending.has(msg.id)) {
                const { resolve, reject } = pending.get(msg.id)
                pending.delete(msg.id)
                if (msg.error) reject(msg.error)
                else resolve(msg.result)
            }
        } catch {
            // non-JSON line (debug output)
        }
    }
})

server.stderr.on('data', (d) => process.stderr.write(d))

function send(obj) {
    server.stdin.write(JSON.stringify(obj) + '\n')
}

function rpc(method, params) {
    const id = ++msgId
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject })
        send({ jsonrpc: '2.0', id, method, params })
    })
}

function notify(method, params) {
    send({ jsonrpc: '2.0', method, params })
}

async function callTool(name, args = {}) {
    const result = await rpc('tools/call', { name, arguments: args })
    if (!result || !result.content || !result.content[0]) {
        throw new Error(`Tool ${name} returned no content`)
    }
    return result.content[0].text
}

// ---------------------------------------------------------------------------
// Manifest indexes for cross-validation
// ---------------------------------------------------------------------------
const componentNames = new Set(Object.keys(manifest.components))
const aliasNames = new Set(Object.keys(manifest.aliases || {}))

// Sub-components: both dotted (CardV2.Header) and bare (AccordionItem)
const subComponentNames = new Set()
const dottedSubComponents = new Set()
for (const comp of Object.values(manifest.components)) {
    for (const sub of comp.subComponents || []) {
        if (sub.includes('.')) {
            dottedSubComponents.add(sub)
        } else {
            subComponentNames.add(sub)
        }
    }
}

// Enum index: enumName -> Set of members
const enumIndex = new Map()
for (const comp of Object.values(manifest.components)) {
    for (const [enumName, members] of Object.entries(comp.enums || {})) {
        if (!enumIndex.has(enumName)) {
            enumIndex.set(enumName, new Set(Object.keys(members)))
        } else {
            for (const m of Object.keys(members)) {
                enumIndex.get(enumName).add(m)
            }
        }
    }
}

// All valid importable names: components + enums + bare sub-components
const importableNames = new Set([
    ...componentNames,
    ...enumIndex.keys(),
    ...subComponentNames,
])

function isValidTag(tag) {
    if (componentNames.has(tag)) return true
    if (aliasNames.has(tag)) return true
    if (subComponentNames.has(tag)) return true
    if (dottedSubComponents.has(tag)) return true
    // HTML tags (lowercase) are fine
    if (/^[a-z]/.test(tag)) return true
    return false
}

function isValidEnumRef(enumName, member) {
    const members = enumIndex.get(enumName)
    return members ? members.has(member) : false
}

// ---------------------------------------------------------------------------
// Code parsers
// ---------------------------------------------------------------------------
function extractJsxTags(code) {
    const tags = new Set()
    // Match opening and self-closing JSX tags: <ComponentName or <ComponentName.Sub
    const re = /<([A-Z][A-Za-z0-9.]*)/g
    let m
    while ((m = re.exec(code))) {
        tags.add(m[1])
    }
    return tags
}

function extractEnumRefs(code) {
    const refs = new Set()
    // Match EnumName.MEMBER where EnumName starts with uppercase and MEMBER is all caps/underscores
    const re = /([A-Z][A-Za-z0-9]*)\.([A-Z_][A-Z0-9_]*)/g
    let m
    while ((m = re.exec(code))) {
        refs.add(`${m[1]}.${m[2]}`)
    }
    return refs
}

function extractImports(code) {
    const names = new Set()
    // Match: import { A, B, C } from "..."
    const re = /import\s*\{([^}]+)\}\s*from\s*["'][^"']+["']/g
    let m
    while ((m = re.exec(code))) {
        for (const name of m[1].split(',')) {
            const trimmed = name
                .trim()
                .split(/\s+as\s+/)[0]
                .trim()
            if (trimmed) names.add(trimmed)
        }
    }
    return names
}

// ---------------------------------------------------------------------------
// Main test flow
// ---------------------------------------------------------------------------
async function main() {
    console.log('\n--- MCP Smoke Test: server over stdio ---\n')

    // Initialize
    await rpc('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'smoke-test', version: '1.0.0' },
    })
    notify('notifications/initialized', {})
    console.log('  Server initialized\n')

    // -- tools/list --
    console.log('[tools/list]')
    const toolsList = await rpc('tools/list', {})
    const toolNames = toolsList.tools.map((t) => t.name)
    assert(
        toolsList.tools.length === 13,
        `13 tools registered (got ${toolsList.tools.length})`,
        toolNames.join(', ')
    )
    for (const required of [
        'list_blend_components',
        'search_components',
        'get_blend_component_props',
        'get_component_variants',
        'get_component_composition',
        'generate_blend_component',
        'scaffold_blend_section',
        'validate_component_usage',
        'get_theme_tokens',
        'generate_component_documentation',
        'get_server_info',
        'get_component_migration',
        'get_theming_guide',
    ]) {
        assert(toolNames.includes(required), `Tool "${required}" present`)
    }

    // -- get_server_info --
    console.log('\n[get_server_info]')
    const info = JSON.parse(await callTool('get_server_info', {}))
    assert(
        info.serverVersion === '3.0.0',
        `serverVersion 3.0.0 (got ${info.serverVersion})`
    )
    assert(
        info.componentCount === 96,
        `componentCount 96 (got ${info.componentCount})`
    )
    assert(info.toolCount === 13, `toolCount 13 (got ${info.toolCount})`)
    assert(
        info.deprecatedCount >= 30,
        `deprecatedCount >= 30 (got ${info.deprecatedCount})`
    )
    assert(
        info.migrationCount >= 30,
        `migrationCount >= 30 (got ${info.migrationCount})`
    )
    assert(
        info.generationBreakdown?.v1 === 53 &&
            info.generationBreakdown?.v2 === 43,
        `generationBreakdown v1=53 v2=43 (got ${JSON.stringify(info.generationBreakdown)})`
    )

    // -- list_blend_components (v2 filter) --
    console.log('\n[list_blend_components generation=v2]')
    const v2ListRaw = await callTool('list_blend_components', {
        generation: 'v2',
    })
    const v2List = JSON.parse(v2ListRaw)
    const v2Comps = v2List.components || v2List
    assert(
        Array.isArray(v2Comps) && v2Comps.length === 43,
        `43 V2 components (got ${Array.isArray(v2Comps) ? v2Comps.length : 'not array'})`
    )
    const allV2Dark = v2Comps.every((c) => c.darkModeCapable === true)
    assert(allV2Dark, 'All V2 components are darkModeCapable')

    // -- list_blend_components (v1 filter, deprecated) --
    console.log('\n[list_blend_components generation=v1]')
    const v1ListRaw = await callTool('list_blend_components', {
        generation: 'v1',
    })
    const v1List = JSON.parse(v1ListRaw)
    const v1Comps = v1List.components || v1List
    assert(
        Array.isArray(v1Comps) && v1Comps.length === 53,
        `53 V1 components (got ${Array.isArray(v1Comps) ? v1Comps.length : 'not array'})`
    )
    const v1WithSuccessor = v1Comps.filter((c) => c.deprecated && c.successor)
    assert(
        v1WithSuccessor.length >= 30,
        `>= 30 deprecated V1 with successor (got ${v1WithSuccessor.length})`
    )

    // -- get_blend_component_props (deprecated V1) --
    console.log('\n[get_blend_component_props Button (deprecated)]')
    const btnPropsRaw = await callTool('get_blend_component_props', {
        componentName: 'Button',
    })
    const btnProps = JSON.parse(btnPropsRaw)
    assert(
        btnProps.deprecationNotice && btnProps.successor === 'ButtonV2',
        `Button deprecationNotice + successor=ButtonV2`
    )
    assert(btnProps.props.length > 0, 'Button has props')

    // -- get_blend_component_props (V2) --
    console.log('\n[get_blend_component_props ButtonV2]')
    const btnV2PropsRaw = await callTool('get_blend_component_props', {
        componentName: 'ButtonV2',
    })
    const btnV2Props = JSON.parse(btnV2PropsRaw)
    assert(!btnV2Props.deprecationNotice, 'ButtonV2 has no deprecationNotice')
    assert(
        btnV2Props.generation === 'v2',
        `ButtonV2 generation=v2 (got ${btnV2Props.generation})`
    )
    assert(btnV2Props.darkModeCapable === true, 'ButtonV2 darkModeCapable=true')
    assert(btnV2Props.props.length > 0, 'ButtonV2 has props')

    // -- get_component_migration --
    console.log('\n[get_component_migration Switch]')
    const migRaw = await callTool('get_component_migration', {
        componentName: 'Switch',
    })
    const mig = JSON.parse(migRaw)
    assert(
        mig.successor === 'SwitchV2',
        `Switch successor=SwitchV2 (got ${mig.successor})`
    )
    assert(Array.isArray(mig.propMappings), 'Switch migration has propMappings')

    // -- get_theming_guide --
    console.log('\n[get_theming_guide]')
    const themingRaw = await callTool('get_theming_guide', {})
    const theming = JSON.parse(themingRaw)
    assert(
        theming.tokenSlotCount >= 80,
        `>= 80 token slots (got ${theming.tokenSlotCount})`
    )
    assert(
        theming.v2FactorySlotCount >= 25,
        `>= 25 v2 factory slots (got ${theming.v2FactorySlotCount})`
    )
    assert(
        theming.themeProvider?.props?.length >= 4,
        'ThemeProvider has >= 4 props'
    )

    // -- validate_component_usage (deprecated) --
    console.log('\n[validate_component_usage Switch (deprecated)]')
    const valRaw = await callTool('validate_component_usage', {
        componentName: 'Switch',
        props: {},
    })
    const valResult = JSON.parse(valRaw)
    assert(
        valResult.warnings?.some((w) => w.toLowerCase().includes('deprecated')),
        'Switch validation produces deprecation warning'
    )

    // -- generate_blend_component (V2) --
    console.log('\n[generate_blend_component ButtonV2]')
    const genCode = await callTool('generate_blend_component', {
        componentName: 'ButtonV2',
        props: { buttonType: 'ButtonV2Type.PRIMARY', text: 'Click me' },
    })
    assert(genCode.includes('ButtonV2'), 'Generated code contains ButtonV2')
    assert(
        genCode.includes('@juspay/blend-design-system'),
        'Generated code has correct import'
    )

    // -- generate_blend_component: string escaping (CodeQL regression) --
    // Input runtime value: Save to C:\Users\"docs
    // Escaped JSX attribute: text="Save to C:\\Users\\\"docs"
    console.log('\n[generate_blend_component string escaping]')
    const escapeCode = await callTool('generate_blend_component', {
        componentName: 'ButtonV2',
        props: {
            buttonType: 'ButtonV2Type.PRIMARY',
            text: 'Save to C:\\Users\\"docs',
        },
    })
    const expectedAttr = String.raw`text="Save to C:\\Users\\\"docs"`
    assert(
        escapeCode.includes(expectedAttr),
        'Backslashes escaped before quotes in string props',
        'expected: ' + expectedAttr
    )
    const buggyAttr = String.raw`text="Save to C:\Users\\"docs"`
    assert(
        !escapeCode.includes(buggyAttr),
        'Raw backslash is not emitted verbatim (old bug)',
        'found: ' + buggyAttr
    )

    // -- scaffold all 5 section types --
    console.log('\n[scaffold_blend_section x5]')
    const scaffoldTypes = [
        'fintech_kpi_summary_with_chart',
        'transaction_list_with_controls',
        'interactive_modal_with_form',
        'settings_form',
        'data_table_with_filters',
    ]

    const allGeneratedCode = [genCode]
    const scaffoldOutputs = {}

    for (const type of scaffoldTypes) {
        const code = await callTool('scaffold_blend_section', {
            sectionType: type,
            options: {},
        })
        scaffoldOutputs[type] = code
        allGeneratedCode.push(code)
        assert(code.length > 100, `${type}: generated > 100 chars`)
    }

    // -- Cross-validate ALL generated code against manifest --
    console.log('\n[cross-validate generated code vs manifest]')

    const allTags = new Set()
    const allEnums = new Set()
    const allImports = new Set()

    for (const code of allGeneratedCode) {
        for (const tag of extractJsxTags(code)) allTags.add(tag)
        for (const ref of extractEnumRefs(code)) allEnums.add(ref)
        for (const name of extractImports(code)) allImports.add(name)
    }

    // Check JSX tags
    const badTags = [...allTags].filter((t) => !isValidTag(t))
    assert(
        badTags.length === 0,
        `All ${allTags.size} JSX tags exist in manifest`,
        badTags.length ? `unknown: ${badTags.join(', ')}` : ''
    )

    // Check enum refs
    const badEnums = [...allEnums].filter((ref) => {
        const [enumName, member] = ref.split('.')
        return !isValidEnumRef(enumName, member)
    })
    assert(
        badEnums.length === 0,
        `All ${allEnums.size} enum refs (Enum.MEMBER) exist in manifest`,
        badEnums.length ? `unknown: ${badEnums.join(', ')}` : ''
    )

    // Check imports
    const badImports = [...allImports].filter((n) => !importableNames.has(n))
    assert(
        badImports.length === 0,
        `All ${allImports.size} imported names exist in manifest`,
        badImports.length ? `unknown: ${badImports.join(', ')}` : ''
    )

    // -- Check for V1-only component leakage in scaffolds --
    console.log('\n[V1 leakage check in scaffolds]')
    const v1OnlyComponents = [
        'Toggle',
        'TextInput',
        'SingleSelect',
        'Checkbox',
        'Modal',
        'Card',
        'Charts',
        'StatCard',
        'Text',
    ]
    // These V1 names should NOT appear as JSX tags in scaffold output
    // (they may appear in DataTable which has no V2, that's fine)
    for (const [type, code] of Object.entries(scaffoldOutputs)) {
        const tags = extractJsxTags(code)
        const leaked = v1OnlyComponents.filter((v1) => tags.has(v1))
        assert(
            leaked.length === 0,
            `${type}: no V1-only component leakage`,
            leaked.length ? `found: ${leaked.join(', ')}` : ''
        )
    }

    // -- Write scaffold .tsx files for tsc typecheck --
    console.log('\n[write .tsx files for typecheck]')
    const storybookDir = join(__dirname, '..', '..', 'apps', 'storybook')
    const checkDir = join(storybookDir, 'mcp-check')
    rmSync(checkDir, { recursive: true, force: true })
    mkdirSync(checkDir, { recursive: true })

    let fileIdx = 0
    for (const [type, code] of Object.entries(scaffoldOutputs)) {
        fileIdx++
        // Robustly split import lines from JSX body
        const importLines = []
        const bodyLines = []
        for (const line of code.split('\n')) {
            if (/^\s*import\s/.test(line)) {
                importLines.push(line.trim())
            } else {
                bodyLines.push(line)
            }
        }
        const imports = importLines.join('\n')
        const jsx = bodyLines.join('\n').trim()
        const tsx = `${imports}

export function Scaffold${fileIdx}() {
  return (
    ${jsx}
  );
}
`
        const fname = `scaffold-${fileIdx}.tsx`
        writeFileSync(join(checkDir, fname), tsx)
        console.log(`  \u2705 wrote ${fname}`)
    }

    // Also write the generate_blend_component output
    {
        const importLines = []
        const bodyLines = []
        for (const line of genCode.split('\n')) {
            if (/^\s*import\s/.test(line)) {
                importLines.push(line.trim())
            } else {
                bodyLines.push(line)
            }
        }
        const imports = importLines.join('\n')
        const jsx = bodyLines.join('\n').trim()
        const tsx = `${imports}

export function GeneratedComponent() {
  return (
    ${jsx}
  );
}
`
        writeFileSync(join(checkDir, 'generated.tsx'), tsx)
        console.log('  \u2705 wrote generated.tsx')
    }

    // Write tsconfig
    const tsconfig = {
        extends: './tsconfig.json',
        include: ['mcp-check/**/*.tsx'],
    }
    writeFileSync(
        join(storybookDir, 'tsconfig.mcp-check.json'),
        JSON.stringify(tsconfig, null, 2)
    )
    console.log('  \u2705 wrote tsconfig.mcp-check.json')

    // -- Done --
    console.log(`\n=== Smoke test: ${passed} passed, ${failed} failed ===`)

    server.kill()
    process.exit(failed > 0 ? 1 : 0)
}

main().catch((err) => {
    console.error('Smoke test crashed:', err)
    server.kill()
    process.exit(1)
})
