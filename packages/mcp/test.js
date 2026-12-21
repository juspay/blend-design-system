#!/usr/bin/env node
/**
 * test.js — MCP server test harness (dev-only, not shipped)
 * Run: node test.js
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import { validateComponentUsage } from './validators.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

let passed = 0
let failed = 0

function assert(condition, description, reason = '') {
    if (condition) {
        console.log(`✅ PASS: ${description}`)
        passed++
    } else {
        console.log(`❌ FAIL: ${description}${reason ? ` — ${reason}` : ''}`)
        failed++
    }
}

// ---------------------------------------------------------------------------
// Section 1: Manifest integrity
// ---------------------------------------------------------------------------
console.log('\n--- Section 1: Manifest integrity ---')

const manifestPath = path.join(__dirname, 'manifest.json')
let manifest = null

try {
    const raw = fs.readFileSync(manifestPath, 'utf-8')
    manifest = JSON.parse(raw)
    assert(true, 'manifest.json exists and is valid JSON')
} catch (err) {
    assert(false, 'manifest.json exists and is valid JSON', err.message)
    console.log('\n=== Results: 0 passed, 1 failed ===')
    console.log('Cannot continue without manifest.json')
    process.exit(1)
}

assert(
    manifest.version === '3.0.0',
    'manifest.version === "3.0.0"',
    `got "${manifest.version}"`
)

const componentKeys = Object.keys(manifest.components || {})
assert(
    componentKeys.length >= 47,
    `manifest has >= 47 components`,
    `got ${componentKeys.length}`
)

const tokenKeys = Object.keys(manifest.tokens || {})
const requiredTokenKeys = [
    'colors',
    'spacing',
    'borders',
    'shadows',
    'typography',
]
for (const key of requiredTokenKeys) {
    assert(
        tokenKeys.includes(key),
        `manifest.tokens has key "${key}"`,
        `found keys: ${tokenKeys.join(', ')}`
    )
}

let allComponentsValid = true
let invalidComponents = []
for (const [name, comp] of Object.entries(manifest.components || {})) {
    const valid =
        typeof comp.componentName === 'string' &&
        typeof comp.category === 'string' &&
        Array.isArray(comp.props) &&
        comp.enums !== null &&
        typeof comp.enums === 'object'
    if (!valid) {
        allComponentsValid = false
        invalidComponents.push(name)
    }
}
assert(
    allComponentsValid,
    'Every component has componentName, category, props (array), enums (object)',
    invalidComponents.length > 0
        ? `Invalid: ${invalidComponents.join(', ')}`
        : ''
)

const requiredComponents = [
    'Button',
    'Alert',
    'Modal',
    'Tabs',
    'Checkbox',
    'Switch',
    'Radio',
    'TextInput',
    'SingleSelect',
    'MultiSelect',
    'Accordion',
    'DataTable',
    'Avatar',
    'Breadcrumb',
    'Card',
    'Tag',
    'Tags',
    'Tooltip',
    'Popover',
    'Drawer',
    'Snackbar',
]
for (const name of requiredComponents) {
    assert(
        name in (manifest.components || {}) || name in (manifest.aliases || {}),
        `Component "${name}" exists in manifest (component or alias)`,
        `not found; available: ${componentKeys.slice(0, 5).join(', ')}...`
    )
}

// ---------------------------------------------------------------------------
// Section 2: Compound components
// ---------------------------------------------------------------------------
console.log('\n--- Section 2: Compound components ---')

const accordion = manifest.components['Accordion']
assert(
    accordion?.isCompound === true,
    'Accordion.isCompound === true',
    `got ${accordion?.isCompound}`
)
assert(
    Array.isArray(accordion?.subComponents) &&
        accordion.subComponents.includes('AccordionItem'),
    'Accordion.subComponents includes "AccordionItem"',
    `got ${JSON.stringify(accordion?.subComponents)}`
)

const radio = manifest.components['Radio']
assert(
    radio?.isCompound === true,
    'Radio.isCompound === true',
    `got ${radio?.isCompound}`
)
assert(
    Array.isArray(radio?.subComponents) &&
        radio.subComponents.includes('RadioGroup'),
    'Radio.subComponents includes "RadioGroup"',
    `got ${JSON.stringify(radio?.subComponents)}`
)

const sw = manifest.components['Switch']
assert(
    sw?.isCompound === true,
    'Switch.isCompound === true',
    `got ${sw?.isCompound}`
)
assert(
    Array.isArray(sw?.subComponents) &&
        sw.subComponents.includes('SwitchGroup'),
    'Switch.subComponents includes "SwitchGroup"',
    `got ${JSON.stringify(sw?.subComponents)}`
)

assert(
    'AccordionItem' in (manifest.components || {}),
    'AccordionItem exists as a top-level component in manifest'
)
assert(
    'RadioGroup' in (manifest.components || {}),
    'RadioGroup exists as a top-level component in manifest'
)
assert(
    'SwitchGroup' in (manifest.components || {}),
    'SwitchGroup exists as a top-level component in manifest'
)

// ---------------------------------------------------------------------------
// Section 3: Enum extraction
// ---------------------------------------------------------------------------
console.log('\n--- Section 3: Enum extraction ---')

const button = manifest.components['Button']
const buttonEnums = button?.enums || {}

assert(
    'ButtonType' in buttonEnums,
    'Button has enum ButtonType',
    `found enums: ${Object.keys(buttonEnums).join(', ')}`
)
assert(
    'ButtonSize' in buttonEnums,
    'Button has enum ButtonSize',
    `found enums: ${Object.keys(buttonEnums).join(', ')}`
)
assert(
    'ButtonSubType' in buttonEnums,
    'Button has enum ButtonSubType',
    `found enums: ${Object.keys(buttonEnums).join(', ')}`
)

const buttonTypeMembers = Object.keys(buttonEnums['ButtonType'] || {})
for (const member of ['PRIMARY', 'SECONDARY', 'DANGER', 'SUCCESS']) {
    assert(
        buttonTypeMembers.includes(member),
        `ButtonType has member "${member}"`,
        `found: ${buttonTypeMembers.join(', ')}`
    )
}

const alert = manifest.components['Alert']
const alertEnums = alert?.enums || {}
assert(
    'AlertVariant' in alertEnums,
    'Alert has enum AlertVariant',
    `found enums: ${Object.keys(alertEnums).join(', ')}`
)
assert(
    'AlertStyle' in alertEnums,
    'Alert has enum AlertStyle',
    `found enums: ${Object.keys(alertEnums).join(', ')}`
)

const tabs = manifest.components['Tabs']
const tabsEnums = tabs?.enums || {}
assert(
    'TabsVariant' in tabsEnums,
    'Tabs has enum TabsVariant',
    `found enums: ${Object.keys(tabsEnums).join(', ')}`
)
assert(
    'TabsSize' in tabsEnums,
    'Tabs has enum TabsSize',
    `found enums: ${Object.keys(tabsEnums).join(', ')}`
)

// ---------------------------------------------------------------------------
// Section 4: Meta-overrides applied
// ---------------------------------------------------------------------------
console.log('\n--- Section 4: Meta-overrides applied ---')

assert(
    typeof button?.componentDescription === 'string' &&
        button.componentDescription.length > 50,
    'Button.componentDescription contains meaningful text (>50 chars)',
    `got: "${button?.componentDescription?.slice(0, 60)}..."`
)

const buttonPropsWithContext = (button?.props || []).filter(
    (p) => typeof p.llmContext === 'string' && p.llmContext.length > 0
)
assert(
    buttonPropsWithContext.length >= 1,
    'Button props have at least one with a non-empty llmContext',
    `found ${buttonPropsWithContext.length} props with llmContext`
)

assert(
    accordion?.compositionPattern !== null &&
        accordion?.compositionPattern !== undefined &&
        typeof accordion?.compositionPattern === 'string' &&
        accordion.compositionPattern.length > 0,
    'Accordion.compositionPattern is a non-null, non-empty string',
    `got: ${JSON.stringify(accordion?.compositionPattern)}`
)

// ---------------------------------------------------------------------------
// Section 5: Validator logic
// ---------------------------------------------------------------------------
console.log('\n--- Section 5: Validator logic ---')

// Valid props → { valid: true }
const validResult = validateComponentUsage(manifest, 'Button', {
    text: 'Submit',
})
assert(
    validResult.valid === true,
    'validateComponentUsage: valid props → { valid: true }',
    `errors: ${validResult.errors.join('; ')}`
)

// Unknown prop → errors mention the unknown prop
const unknownResult = validateComponentUsage(manifest, 'Button', {
    colour: 'red',
})
assert(
    unknownResult.valid === false &&
        unknownResult.errors.some(
            (e) =>
                e.toLowerCase().includes('colour') ||
                e.toLowerCase().includes('unknown')
        ),
    'validateComponentUsage: unknown prop → errors include mention of unknown prop',
    `errors: ${unknownResult.errors.join('; ')}`
)

// Typo → "Did you mean" suggestion
const typoResult = validateComponentUsage(manifest, 'Button', {
    typ: 'primary',
})
assert(
    typoResult.valid === false &&
        typoResult.errors.some((e) => e.includes('Did you mean')),
    'validateComponentUsage: typo prop "typ" → error has "Did you mean" suggestion',
    `errors: ${typoResult.errors.join('; ')}`
)

// Unknown component → errors mention component not found
const unknownCompResult = validateComponentUsage(
    manifest,
    'NonExistentComp',
    {}
)
assert(
    unknownCompResult.valid === false &&
        unknownCompResult.errors.some(
            (e) =>
                e.toLowerCase().includes('not found') ||
                e.toLowerCase().includes('nonexistentcomp')
        ),
    'validateComponentUsage: unknown component → errors mention component not found',
    `errors: ${unknownCompResult.errors.join('; ')}`
)

// ---------------------------------------------------------------------------
// Section 6: Tabs prop count sanity check
// ---------------------------------------------------------------------------
console.log('\n--- Section 6: Tabs prop count sanity check ---')

const tabsProps = tabs?.props || []
assert(
    tabsProps.length < 50,
    `Tabs.props.length < 50 (got ${tabsProps.length}) — should be ~15 Blend-specific props, not inherited HTML props`,
    `got ${tabsProps.length}`
)

// ---------------------------------------------------------------------------
// Section 7: V2 component coverage
// ---------------------------------------------------------------------------
console.log('\n--- Section 7: V2 component coverage ---')

const v2Components = Object.values(manifest.components || {}).filter(
    (c) => c.generation === 'v2'
)
assert(
    v2Components.length >= 40,
    `At least 40 V2 components in manifest (got ${v2Components.length})`
)

const requiredV2 = [
    'ButtonV2',
    'TextInputV2',
    'CheckboxV2',
    'SwitchV2',
    'RadioV2',
    'ModalV2',
    'CardV2',
    'ChartV2',
    'StatCardV2',
    'TabsV2',
    'AccordionV2',
    'DrawerV2',
    'MenuV2',
    'PopoverV2',
    'TooltipV2',
    'SidebarV2',
    'TopbarV2',
    'AvatarV2',
    'TagV2',
    'TagGroupV2',
    'SingleSelectV2',
    'MultiSelectV2',
    'SelectListV2',
    'SelectItemV2',
    'AlertV2',
    'SnackbarV2',
    'BreadcrumbV2',
    'StepperV2',
    'ProgressBarV2',
    'Spinner',
    'EmptyState',
    'Timeline',
    'CodeEditorV2',
    'KeyValuePairV2',
]
for (const name of requiredV2) {
    assert(
        name in (manifest.components || {}),
        `V2 component "${name}" exists in manifest`
    )
}

// All V2 components should be dark mode capable
const v2NoDarkMode = v2Components.filter((c) => !c.darkModeCapable)
assert(
    v2NoDarkMode.length === 0,
    'All V2 components are darkModeCapable',
    `not dark mode: ${v2NoDarkMode.map((c) => c.componentName).join(', ')}`
)

// ---------------------------------------------------------------------------
// Section 8: V2 compound components
// ---------------------------------------------------------------------------
console.log('\n--- Section 8: V2 compound components ---')

const v2Compounds = [
    { name: 'CardV2', sub: 'CardV2.Header' },
    { name: 'TabsV2', sub: 'TabsV2List' },
    { name: 'AccordionV2', sub: 'AccordionV2Item' },
    { name: 'DrawerV2', sub: 'DrawerV2Trigger' },
    { name: 'MenuV2', sub: 'MenuV2Item' },
    { name: 'SidebarV2', sub: 'SidebarV2Panel' },
    { name: 'Timeline', sub: 'TimelineLabel' },
]
for (const { name, sub } of v2Compounds) {
    const comp = manifest.components[name]
    assert(
        comp?.isCompound === true,
        `${name}.isCompound === true`,
        `got ${comp?.isCompound}`
    )
    assert(
        Array.isArray(comp?.subComponents) && comp.subComponents.includes(sub),
        `${name}.subComponents includes "${sub}"`,
        `got ${JSON.stringify(comp?.subComponents)}`
    )
    assert(
        typeof comp?.compositionPattern === 'string' &&
            comp.compositionPattern.length > 0,
        `${name}.compositionPattern is a non-empty string`
    )
}

// ---------------------------------------------------------------------------
// Section 9: Deprecation & migrations
// ---------------------------------------------------------------------------
console.log('\n--- Section 9: Deprecation & migrations ---')

const migrations = manifest.migrations || {}
assert(
    Object.keys(migrations).length >= 30,
    `At least 30 migration entries (got ${Object.keys(migrations).length})`
)

// Spot-check a migration
const buttonMigration = migrations['Button']
assert(
    buttonMigration?.successor === 'ButtonV2',
    'Button migration successor is ButtonV2',
    `got ${buttonMigration?.successor}`
)
assert(
    Array.isArray(buttonMigration?.propMappings) &&
        buttonMigration.propMappings.length > 0,
    'Button migration has propMappings array'
)
assert(
    typeof buttonMigration?.summary === 'string' &&
        buttonMigration.summary.length > 0,
    'Button migration has a summary string'
)

// Deprecated V1 components should have a successor that exists in manifest
const deprecatedWithoutSuccessor = Object.values(
    manifest.components || {}
).filter((c) => c.deprecated && !c.successor)
assert(
    deprecatedWithoutSuccessor.length === 0,
    'All deprecated components have a successor',
    `missing successor: ${deprecatedWithoutSuccessor
        .map((c) => c.componentName)
        .join(', ')}`
)

// All migration successors should exist in the manifest
const badMigrations = Object.entries(migrations).filter(
    ([, mig]) => !manifest.components[mig.successor]
)
assert(
    badMigrations.length === 0,
    'All migration successors exist in manifest',
    `bad: ${badMigrations.map(([k]) => k).join(', ')}`
)

// ---------------------------------------------------------------------------
// Section 10: Theming section
// ---------------------------------------------------------------------------
console.log('\n--- Section 10: Theming section ---')

const theming = manifest.theming || {}
assert(typeof theming.description === 'string', 'theming.description exists')
assert(
    theming.themeProvider?.props?.length >= 4,
    'theming.themeProvider has at least 4 props',
    `got ${theming.themeProvider?.props?.length}`
)
assert(
    Array.isArray(theming.componentTokenSlots) &&
        theming.componentTokenSlots.length >= 80,
    `theming.componentTokenSlots has >= 80 slots (got ${
        theming.componentTokenSlots?.length
    })`
)
assert(
    typeof theming.slotToComponent === 'object' &&
        Object.keys(theming.slotToComponent).length >= 80,
    `theming.slotToComponent has >= 80 mappings (got ${
        Object.keys(theming.slotToComponent || {}).length
    })`
)
assert(
    Array.isArray(theming.v2TokenFactorySlots) &&
        theming.v2TokenFactorySlots.length >= 25,
    `theming.v2TokenFactorySlots has >= 25 slots (got ${
        theming.v2TokenFactorySlots?.length
    })`
)
assert(
    theming.breakpoints?.sm === 320 && theming.breakpoints?.lg === 1024,
    'theming.breakpoints has sm=320, lg=1024'
)

// ---------------------------------------------------------------------------
// Section 11: Alias resolution
// ---------------------------------------------------------------------------
console.log('\n--- Section 11: Alias resolution ---')

const aliases = manifest.aliases || {}
assert(
    aliases['Tags']?.parent === 'Tag',
    'Alias Tags → Tag',
    `got ${JSON.stringify(aliases['Tags'])}`
)
assert(
    aliases['ChartsV2']?.parent === 'ChartV2',
    'Alias ChartsV2 → ChartV2',
    `got ${JSON.stringify(aliases['ChartsV2'])}`
)
assert(
    aliases['SelectV2']?.parent === 'SelectItemV2',
    'Alias SelectV2 → SelectItemV2',
    `got ${JSON.stringify(aliases['SelectV2'])}`
)
assert(
    Object.keys(aliases).length >= 100,
    `At least 100 aliases (got ${Object.keys(aliases).length})`
)

// ---------------------------------------------------------------------------
// Section 12: V2 meta-overrides applied
// ---------------------------------------------------------------------------
console.log('\n--- Section 12: V2 meta-overrides applied ---')

const buttonV2 = manifest.components['ButtonV2']
assert(
    typeof buttonV2?.componentDescription === 'string' &&
        buttonV2.componentDescription.length > 50 &&
        !buttonV2.componentDescription.startsWith('A ButtonV2 '),
    'ButtonV2 has a rich description from meta-override',
    `got: "${buttonV2?.componentDescription?.slice(0, 60)}..."`
)
const buttonV2WithLlmContext = (buttonV2?.props || []).filter(
    (p) => typeof p.llmContext === 'string' && p.llmContext.length > 0
)
assert(
    buttonV2WithLlmContext.length >= 3,
    `ButtonV2 has >= 3 props with llmContext (got ${buttonV2WithLlmContext.length})`
)
assert(
    Array.isArray(buttonV2?.usageExamples) &&
        buttonV2.usageExamples.length >= 1,
    'ButtonV2 has at least 1 usage example'
)

const cardV2 = manifest.components['CardV2']
assert(
    typeof cardV2?.compositionPattern === 'string' &&
        cardV2.compositionPattern.includes('<CardV2'),
    'CardV2.compositionPattern includes CardV2 compound pattern'
)

const modalV2 = manifest.components['ModalV2']
assert(
    typeof modalV2?.componentDescription === 'string' &&
        modalV2.componentDescription.length > 50,
    'ModalV2 has a rich description from meta-override'
)

// ---------------------------------------------------------------------------
// Section 13: Validator with deprecation warning
// ---------------------------------------------------------------------------
console.log('\n--- Section 13: Validator with deprecation ---')

const deprecatedResult = validateComponentUsage(manifest, 'Button', {
    text: 'Test',
})
assert(
    deprecatedResult.warnings.some((w) =>
        w.toLowerCase().includes('deprecated')
    ),
    'Validating a deprecated V1 component produces a deprecation warning',
    `warnings: ${deprecatedResult.warnings.join('; ')}`
)

// Alias resolution in validator
const aliasResult = validateComponentUsage(manifest, 'Tags', {})
assert(
    aliasResult.valid !== undefined,
    'Validator resolves alias "Tags" without error',
    `errors: ${aliasResult.errors.join('; ')}`
)

// ---------------------------------------------------------------------------
// Final results
// ---------------------------------------------------------------------------
console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`)
process.exit(failed > 0 ? 1 : 0)
