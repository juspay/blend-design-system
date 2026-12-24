#!/usr/bin/env node

/**
 * generateManifest.js
 *
 * Dev-only build script. NOT shipped in the npm package.
 *
 * Generates manifest.json (schema v3) for the Blend MCP server.
 *
 * Component discovery is driven by packages/blend/lib/main.ts — the ground
 * truth of the public API — so every publicly exported component lands in
 * the manifest and nothing that is merely internal does.
 *
 * Schema v3 additions over v2:
 *   - per-component: generation ('v1'|'v2'), deprecated, successor,
 *     darkModeCapable, relatedComponents, subComponentProps
 *   - top-level: aliases, migrations (auto V1→V2 prop diff + authored notes),
 *     theming (component token slots, V2 resolvers, ThemeProvider guide)
 *
 * Usage:
 *   node packages/mcp/generateManifest.js
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { Node, Project, SyntaxKind } from 'ts-morph'

const SyntaxKindMinus = SyntaxKind.MinusToken

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const BLEND_LIB_DIR = path.resolve(__dirname, '../blend/lib')
const MAIN_TS_PATH = path.join(BLEND_LIB_DIR, 'main.ts')
const COMPONENTS_DIR = path.join(BLEND_LIB_DIR, 'components')
const TOKENS_DIR = path.join(BLEND_LIB_DIR, 'tokens')
const USE_COMPONENT_TOKEN_PATH = path.join(
    BLEND_LIB_DIR,
    'context/useComponentToken.ts'
)
const TOKEN_ENGINE_RESOLVE_PATH = path.resolve(
    __dirname,
    '../token-engine/src/resolve-all-tokens.ts'
)
const META_OVERRIDES_DIR = path.resolve(__dirname, 'meta-overrides')
const OUTPUT_PATH = path.resolve(__dirname, 'manifest.json')

// ---------------------------------------------------------------------------
// Shared ts-morph project (files are cached by path)
// ---------------------------------------------------------------------------

const sharedProject = new Project({
    skipAddingFilesFromTsConfig: true,
    compilerOptions: { allowJs: true },
})

function getSourceFile(filePath) {
    if (!fs.existsSync(filePath)) return null
    try {
        return sharedProject.addSourceFileAtPath(filePath)
    } catch (err) {
        console.warn(
            `  [WARN] ts-morph failed to parse ${filePath}: ${err.message}`
        )
        return null
    }
}

// ---------------------------------------------------------------------------
// V1 → V2 successor map (null = no V2 successor exists)
// ---------------------------------------------------------------------------

const SUCCESSOR_MAP = {
    Accordion: 'AccordionV2',
    Alert: 'AlertV2',
    Avatar: 'AvatarV2',
    AvatarGroup: null,
    Badge: null,
    Breadcrumb: 'BreadcrumbV2',
    Button: 'ButtonV2',
    ButtonGroup: 'ButtonGroupV2',
    Card: 'CardV2',
    Charts: 'ChartV2',
    ChatInput: 'ChatInputV2',
    Checkbox: 'CheckboxV2',
    CodeBlock: null,
    CodeEditor: 'CodeEditorV2',
    DataTable: null,
    DateRangePicker: null,
    SingleDatePicker: null,
    TimePicker: null,
    Directory: null,
    Drawer: 'DrawerV2',
    TextInput: 'TextInputV2',
    NumberInput: 'NumberInputV2',
    SearchInput: 'SearchInputV2',
    OTPInput: 'OTPInputV2',
    UnitInput: null,
    DropdownInput: null,
    MultiValueInput: 'MultiValueInputV2',
    TextArea: 'TextAreaV2',
    KeyValuePair: 'KeyValuePairV2',
    Menu: 'MenuV2',
    Modal: 'ModalV2',
    MultiSelect: 'MultiSelectV2',
    Popover: 'PopoverV2',
    ProgressBar: 'ProgressBarV2',
    Radio: 'RadioV2',
    Sidebar: 'SidebarV2',
    Skeleton: null,
    SingleSelect: 'SingleSelectV2',
    Slider: null,
    Snackbar: 'SnackbarV2',
    SplitTag: null,
    StatCard: 'StatCardV2',
    Stepper: 'StepperV2',
    Switch: 'SwitchV2',
    Tabs: 'TabsV2',
    Tags: 'TagV2',
    Tooltip: 'TooltipV2',
    Topbar: 'TopbarV2',
    Upload: 'UploadV2',
    VirtualList: null,
}

// V1 components with a SECONDARY V2 successor worth mentioning in migration
// (keyed by manifest entry name, i.e. the primary export name)
const SUCCESSOR_EXTRA_MAP = {
    Tag: ['TagGroupV2'],
    MultiSelect: ['MultiSelectListV2'],
    SingleSelect: ['SelectListV2'],
}

// Components whose props type name deviates from the `${Name}Props`
// convention (V1 and V2 irregularities discovered during generation)
const PROPS_NAME_EXCEPTIONS = {
    OTPInput: 'OTPProps',
    KeyValuePair: 'KeyValuePairPropTypes',
    KeyValuePairV2: 'KeyValuePairV2PropTypes',
    DrawerV2: 'DrawerV2RootProps',
    Timeline: 'TimelineRootProps',
}

// V1 components that support dark mode (per CLAUDE.md — the rest are light-only)
const V1_DARK_MODE = [
    'Modal',
    'Card',
    'Upload',
    'Tags',
    'Badge',
    'AvatarGroup',
    'ButtonGroup',
    'CodeBlock',
    'Directory',
    'Skeleton',
    'DateRangePicker',
    'Sidebar',
]

// ---------------------------------------------------------------------------
// Authored compound maps
// ---------------------------------------------------------------------------

// V1 compounds: sub-components are real top-level exports
const V1_COMPOUNDS = {
    Accordion: { subComponents: ['AccordionItem'] },
    Radio: { subComponents: ['RadioGroup'] },
    Switch: { subComponents: ['SwitchGroup'] },
    ButtonGroup: { subComponents: ['Button'] },
}

// V2 compounds that are expressed through named sibling exports rather than
// Object.assign statics. Auto-derived statics (CardV2, Timeline, Skeleton)
// are merged with these at generation time.
const V2_COMPOUND_ADDITIONS = {
    TabsV2: ['TabsV2List', 'TabsV2Trigger', 'TabsV2Content'],
    AccordionV2: ['AccordionV2Item'],
    MenuV2: ['MenuV2Content', 'MenuV2Item', 'MenuV2SubMenu'],
    SidebarV2: [
        'SidebarV2Panel',
        'SidebarV2Header',
        'SidebarV2Footer',
        'SecondarySidebar',
    ],
    SelectListV2: ['SelectListV2Rows', 'SelectListV2Surface'],
    DrawerV2: [
        'DrawerV2Trigger',
        'DrawerV2Portal',
        'DrawerV2Overlay',
        'DrawerV2Content',
        'DrawerV2Header',
        'DrawerV2Footer',
        'DrawerV2Body',
        'DrawerV2Close',
        'DrawerV2Title',
        'DrawerV2Description',
        'DrawerV2Handle',
        'DrawerV2NestedRoot',
    ],
    Timeline: [
        'TimelineLabel',
        'TimelineHeader',
        'TimelineSubstep',
        'TimelineNode',
        'TimelineShowMore',
    ],
    RadioV2: ['RadioV2Content'],
}

// ---------------------------------------------------------------------------
// Component category mapping (covers V1, V2 and new-generation components)
// ---------------------------------------------------------------------------

const CATEGORY_MAP = {
    action: [
        'Button',
        'ButtonGroup',
        'ButtonV2',
        'ButtonGroupV2',
        'IconButton',
        'LinkButton',
    ],
    input: [
        'TextInput',
        'NumberInput',
        'SearchInput',
        'OTPInput',
        'UnitInput',
        'DropdownInput',
        'MultiValueInput',
        'TextArea',
        'TextInputV2',
        'TextAreaV2',
        'NumberInputV2',
        'OTPInputV2',
        'SearchInputV2',
        'MultiValueInputV2',
        'UploadV2',
        'ChatInput',
        'ChatInputV2',
        'Checkbox',
        'CheckboxV2',
        'Switch',
        'SwitchV2',
        'Radio',
        'RadioV2',
        'Select',
        'SelectItemV2',
        'SingleSelect',
        'SingleSelectV2',
        'MultiSelect',
        'MultiSelectV2',
        'SelectListV2',
        'MultiSelectListV2',
        'Slider',
        'DateRangePicker',
        'SingleDatePicker',
        'TimePicker',
        'Upload',
    ],
    'data-display': [
        'DataTable',
        'StatCard',
        'StatCardV2',
        'Charts',
        'ChartV2',
        'Card',
        'CardV2',
        'KeyValuePair',
        'KeyValuePairV2',
        'Avatar',
        'AvatarV2',
        'AvatarGroup',
        'Tag',
        'TagV2',
        'TagGroupV2',
        'Badge',
        'SplitTag',
        'CodeBlock',
        'CodeEditor',
        'CodeEditorV2',
        'Directory',
        'Text',
        'VirtualList',
        'Timeline',
        'EmptyState',
        'TruncatedTextWithTooltipV2',
    ],
    feedback: [
        'Alert',
        'AlertV2',
        'Snackbar',
        'SnackbarV2',
        'ProgressBar',
        'ProgressBarV2',
        'Skeleton',
        'Spinner',
    ],
    navigation: [
        'Tabs',
        'TabsV2',
        'Breadcrumb',
        'BreadcrumbV2',
        'Stepper',
        'StepperV2',
        'Sidebar',
        'SidebarV2',
        'Topbar',
        'TopbarV2',
        'Menu',
        'MenuV2',
        'Accordion',
        'AccordionV2',
    ],
    overlay: [
        'Modal',
        'ModalV2',
        'Drawer',
        'DrawerV2',
        'Popover',
        'PopoverV2',
        'Tooltip',
        'TooltipV2',
    ],
}

/** Return the category string for a component name. */
function getCategory(componentName) {
    for (const [cat, names] of Object.entries(CATEGORY_MAP)) {
        if (names.includes(componentName)) return cat
    }
    return 'general'
}

// ---------------------------------------------------------------------------
// Authored migration notes (applied on top of the auto prop diff)
// ---------------------------------------------------------------------------

const MIGRATION_NOTES = {
    Button: {
        summary:
            'ButtonV2 keeps the Button API (buttonType, size, subType, text, loading) and adds leftSlot/rightSlot, skeleton loading, and explicit width control. Dark mode is supported.',
    },
    Modal: {
        summary:
            'ModalV2 replaces the open/onClose pair with required isOpen/onClose props, adds title/subtitle props for standard headers (headerSlot remains for full control), and supports dark mode.',
    },
    Tabs: {
        summary:
            'TabsV2 is a compound component: wrap TabsV2List (containing TabsV2Trigger per tab) and TabsV2Content children instead of passing tabsList/config props.',
    },
    Switch: {
        summary:
            'SwitchV2 keeps on/off/onChange and aligns sizing on SelectorV2Size. SwitchGroup has no direct V2 equivalent — compose SwitchV2 instances manually.',
    },
    Checkbox: {
        summary:
            'CheckboxV2 keeps onCheckedChange/onChange semantics with SelectorV2Size sizing and adds indeterminate and description support.',
    },
    Radio: {
        summary:
            'RadioV2 keeps onValueChange semantics with SelectorV2Size sizing. RadioV2Content is available for rich custom radio content.',
    },
    Alert: {
        summary:
            'AlertV2 keeps variant semantics and adds a linkSlot for inline actions. Dark mode is supported.',
    },
    Tag: {
        summary:
            'TagV2 is the single-tag replacement; TagGroupV2 replaces multi-tag rendering. Both support dark mode.',
    },
    Avatar: {
        summary:
            'AvatarV2 keeps name/src/size semantics with a simplified AvatarV2Size enum and dark mode support.',
    },
    Breadcrumb: {
        summary:
            'BreadcrumbV2 keeps items/onBreadcrumbClick semantics with updated types and dark mode support.',
    },
    Tooltip: {
        summary:
            'TooltipV2 keeps content/placement semantics with TooltipV2Placement and adds rich content slots.',
    },
    ProgressBar: {
        summary:
            'ProgressBarV2 splits into LinearProgressBarV2 and CircularProgressBarV2 with explicit variants and dark mode support.',
    },
    Snackbar: {
        summary:
            'SnackbarV2 moves to an imperative addSnackbarV2() API for queueing messages; the declarative component is also exported.',
    },
    Drawer: {
        summary:
            'DrawerV2 keeps open/onOpenChange and the compound parts, renamed with a DrawerV2 prefix. It is headless by default; pass variant={DrawerV2Variant.STYLED} for token-driven layout and dark mode.',
    },
    StatCard: {
        summary:
            'StatCardV2 keeps title/value/change semantics with StatCardV2Variant (NUMBER/LINE/BAR/PROGRESS_BAR) and dark mode support.',
    },
    Charts: {
        summary:
            'ChartV2 keeps the data/chartType model with ChartTypeV2 enums, chartHeaderSlot, and dark mode support.',
    },
    Card: {
        summary:
            'CardV2 is a compound component: use CardV2.Header / CardV2.Body / CardV2.Content / CardV2.Footer statics (also exported as named components) instead of card slot props.',
    },
    Accordion: {
        summary:
            'AccordionV2 keeps the Accordion + AccordionItem compound pattern with AccordionV2Item and animation support.',
    },
    Stepper: {
        summary:
            'StepperV2 keeps the steps model with StepperV2Type variants and dark mode support.',
    },
    Sidebar: {
        summary:
            'SidebarV2 is a compound component built from SidebarV2Panel/Header/Footer parts with SecondarySidebar support and dark mode.',
    },
    Menu: {
        summary:
            'MenuV2 composes MenuV2Content/MenuV2Item/MenuV2SubMenu with a simplified items model and dark mode support.',
    },
    Popover: {
        summary:
            'PopoverV2 keeps content/trigger semantics with placement control and dark mode support.',
    },
    Topbar: {
        summary:
            'TopbarV2 keeps the topbar layout model with dark mode support.',
    },
}

// ---------------------------------------------------------------------------
// Prop categorisation (unchanged from v2 generator)
// ---------------------------------------------------------------------------

function categorizeProperty(propName) {
    const name = propName.toLowerCase()

    if (
        name.includes('variant') ||
        name.includes('size') ||
        name.includes('color') ||
        name.includes('type')
    ) {
        return 'Appearance'
    }
    if (
        name.startsWith('on') ||
        name.includes('callback') ||
        name.includes('handler')
    ) {
        return 'Events'
    }
    if (
        name.includes('children') ||
        name.includes('content') ||
        name.includes('text') ||
        name.includes('label') ||
        name.includes('title') ||
        name.includes('description') ||
        name.includes('placeholder')
    ) {
        return 'Content'
    }
    if (
        name.includes('width') ||
        name.includes('height') ||
        name.includes('position') ||
        name.includes('placement') ||
        name.includes('align') ||
        name.includes('direction')
    ) {
        return 'Layout'
    }
    if (
        name.includes('disabled') ||
        name.includes('loading') ||
        name.includes('open') ||
        name.includes('visible') ||
        name.includes('active') ||
        name.includes('checked') ||
        name.includes('selected') ||
        name.includes('error') ||
        name.includes('required')
    ) {
        return 'State'
    }
    if (name.includes('class') || name.includes('style')) {
        return 'Styling'
    }

    return 'General'
}

// ---------------------------------------------------------------------------
// Auto-generate llmContext from prop name + type (unchanged)
// ---------------------------------------------------------------------------

function autoLlmContext(propName, propType, enumsMap) {
    if (enumsMap && enumsMap[propType]) {
        const members = Object.keys(enumsMap[propType])
            .map((m) => `${propType}.${m}`)
            .join(', ')
        return `Controls the ${propName}. Valid values: ${members}`
    }
    if (propType.includes('ReactNode') || propType.includes('ReactElement')) {
        return `React element to render as ${propName}`
    }
    if (propType === 'boolean') {
        return `Set to true to enable ${propName}`
    }
    if (propType === 'string') {
        return `Text value for ${propName}`
    }
    if (propType === 'number') {
        return `Numeric value for ${propName}`
    }
    if (propType.includes('=>') || propType.includes('() =>')) {
        return `Callback function for ${propName}`
    }
    return `Sets the ${propName} of the component`
}

// ---------------------------------------------------------------------------
// Component discovery — driven by lib/main.ts
// ---------------------------------------------------------------------------

/**
 * Discover all publicly exported components from main.ts.
 *
 * Returns [{ name, dir (relative to lib/components), generation }]
 *
 * - `export * from './components/X'` → component X
 * - `export { A } from './components/X'` → component X (named block)
 * - The `Inputs` barrel is expanded through its own index.ts
 * - Generation is derived from the position of the "V2 components" section
 *   header comment in main.ts
 */
function discoverComponents() {
    const mainFile = getSourceFile(MAIN_TS_PATH)
    if (!mainFile) {
        throw new Error(`Could not parse ${MAIN_TS_PATH}`)
    }

    const mainText = fs.readFileSync(MAIN_TS_PATH, 'utf-8')
    const mainLines = mainText.split('\n')
    const v2SectionLine = mainLines.findIndex((l) =>
        l.includes('V2 components')
    )
    if (v2SectionLine === -1) {
        throw new Error(
            'Could not find the "V2 components" section marker in lib/main.ts — ' +
                'generation classification (v1/v2) would silently mark every ' +
                'component as v2. Update the marker lookup if main.ts was reorganized.'
        )
    }

    const discovered = []
    const seen = new Set()

    function addEntry(name, dir, generation) {
        if (seen.has(name)) return
        seen.add(name)
        discovered.push({ name, dir, generation })
    }

    for (const expDecl of mainFile.getExportDeclarations()) {
        const specifier = expDecl.getModuleSpecifierValue()
        if (!specifier || !specifier.startsWith('./components/')) continue

        const relPath = specifier.replace('./components/', '')
        const declLine = expDecl.getStartLineNumber()

        for (const target of resolveExportPath(relPath)) {
            addEntry(
                target.name,
                target.dir,
                declLine > v2SectionLine ? 'v2' : 'v1'
            )
        }
    }

    return discovered
}

/**
 * Resolve an export path from main.ts to concrete component entries.
 * Umbrella barrels (Inputs) are expanded through their index.ts.
 */
function resolveExportPath(relPath) {
    const segments = relPath.split('/')

    // Umbrella barrel: expand via its own index.ts
    if (
        segments.length === 1 &&
        (relPath === 'Inputs' ||
            relPath === 'InputsV2' ||
            relPath === 'SelectorV2')
    ) {
        const barrelPath = path.join(COMPONENTS_DIR, relPath, 'index.ts')
        const barrel = getSourceFile(barrelPath)
        if (!barrel) {
            console.warn(`  [WARN] No barrel found for umbrella ${relPath}`)
            return [{ name: relPath, dir: relPath }]
        }
        const entries = []
        for (const sub of barrel.getExportDeclarations()) {
            const subSpecifier = sub.getModuleSpecifierValue()
            if (!subSpecifier) continue
            const subName = subSpecifier.replace(/^\.\//, '')
            // `export * from './TextInput'` — one component per line
            if (/^[A-Z]/.test(subName)) {
                entries.push({
                    name: subName,
                    dir: `${relPath}/${subName}`,
                })
            }
        }
        return entries
    }

    // Regular component (possibly nested, e.g. InputsV2/TextInputV2)
    return [{ name: segments[segments.length - 1], dir: relPath }]
}

// ---------------------------------------------------------------------------
// Source file discovery per component
// ---------------------------------------------------------------------------

function listDirSourceFiles(componentDir) {
    if (!fs.existsSync(componentDir)) return []
    return fs
        .readdirSync(componentDir, { withFileTypes: true })
        .filter(
            (e) =>
                e.isFile() &&
                (e.name.endsWith('.ts') || e.name.endsWith('.tsx'))
        )
        .map((e) => path.join(componentDir, e.name))
}

/**
 * Find the file that declares `${componentName}Props` (or the best fallback).
 * V2 naming is inconsistent (types.ts, TextInputV2.types.ts,
 * buttonV2.types.ts), so we try standard candidates first, then scan.
 */
function findComponentSourceFile(componentName, componentDir) {
    if (!fs.existsSync(componentDir)) return null

    const camel = componentName.charAt(0).toLowerCase() + componentName.slice(1)
    const candidates = [
        'types.ts',
        'Types.ts',
        'types.tsx',
        `${componentName}.types.ts`,
        `${camel}.types.ts`,
        `${componentName}.tsx`,
        `${camel}.tsx`,
        'index.ts',
    ]

    for (const candidate of candidates) {
        const fp = path.join(componentDir, candidate)
        if (!fs.existsSync(fp)) continue
        const sf = getSourceFile(fp)
        if (sf && declaresPropsFor(sf, componentName)) return sf
    }

    // Scan all top-level source files for the props declaration
    for (const fp of listDirSourceFiles(componentDir)) {
        const sf = getSourceFile(fp)
        if (sf && declaresPropsFor(sf, componentName)) return sf
    }

    // Fallback: first existing candidate even without a props declaration
    // (some components only export enums/helpers through these files)
    for (const candidate of candidates) {
        const fp = path.join(componentDir, candidate)
        if (fs.existsSync(fp)) return getSourceFile(fp)
    }

    return null
}

function declaresPropsFor(sourceFile, componentName) {
    const target = `${componentName}Props`
    const interfaces = sourceFile.getInterfaces().map((i) => i.getName())
    const aliases = sourceFile.getTypeAliases().map((a) => a.getName())
    return interfaces.includes(target) || aliases.includes(target)
}

/**
 * Find the props node (interface or type alias) by exact type name,
 * searching the whole component dir.
 */
function findPropsNodeByName(typeName, componentDir) {
    for (const fp of listDirSourceFiles(componentDir)) {
        const sf = getSourceFile(fp)
        if (!sf) continue
        const iface = sf.getInterfaces().find((i) => i.getName() === typeName)
        if (iface) return iface
        const alias = sf.getTypeAliases().find((a) => a.getName() === typeName)
        if (alias) return alias
    }
    return null
}

/**
 * Find the props node (interface or type alias) for a component name,
 * searching the whole component dir if needed.
 */
function findPropsNodeAnywhere(componentName, componentDir) {
    const target = `${componentName}Props`
    const files = [
        findComponentSourceFile(componentName, componentDir),
        ...listDirSourceFiles(componentDir)
            .map((fp) => getSourceFile(fp))
            .filter(Boolean),
    ]

    for (const sf of files) {
        if (!sf) continue
        const iface = sf.getInterfaces().find((i) => i.getName() === target)
        if (iface) return iface
        const alias = sf.getTypeAliases().find((a) => a.getName() === target)
        if (alias) return alias
    }
    return null
}

// ---------------------------------------------------------------------------
// Enum + props extraction
// ---------------------------------------------------------------------------

function extractEnumsFromSourceFile(sourceFile) {
    const enumsMap = {}
    const enumDefinitions = {}

    for (const enumDecl of sourceFile.getEnums()) {
        if (!enumDecl.isExported()) continue

        const enumName = enumDecl.getName()
        const membersObj = {}
        const memberParts = []

        for (const member of enumDecl.getMembers()) {
            const memberName = member.getName()
            const memberValue = member.getValue()
            membersObj[memberName] =
                memberValue !== undefined ? memberValue : memberName
            memberParts.push(
                `${memberName} = '${memberValue !== undefined ? memberValue : memberName}'`
            )
        }

        enumsMap[enumName] = membersObj
        enumDefinitions[enumName] =
            `enum ${enumName} { ${memberParts.join(', ')} }`
    }

    return { enumsMap, enumDefinitions }
}

/** Collect exported enums from every top-level source file in the dir. */
function extractEnumsFromDir(componentDir) {
    const enumsMap = {}
    const enumDefinitions = {}
    for (const fp of listDirSourceFiles(componentDir)) {
        const sf = getSourceFile(fp)
        if (!sf) continue
        const { enumsMap: e, enumDefinitions: d } =
            extractEnumsFromSourceFile(sf)
        Object.assign(enumsMap, e)
        Object.assign(enumDefinitions, d)
    }
    return { enumsMap, enumDefinitions }
}

function buildPropFromAstNode(prop, enumsMap, enumDefinitions) {
    const propName = prop.getName()
    const typeNode = prop.getTypeNode ? prop.getTypeNode() : null
    const rawType = typeNode ? typeNode.getText() : 'unknown'
    const required =
        typeof prop.hasQuestionToken === 'function'
            ? !prop.hasQuestionToken()
            : false

    const typeDefinition = enumDefinitions[rawType] || rawType
    const llmCtx = autoLlmContext(propName, rawType, enumsMap)

    let jsDocComment = ''
    try {
        const jsDocs = prop.getJsDocs ? prop.getJsDocs() : []
        jsDocComment = jsDocs
            .map((d) => d.getDescription().trim())
            .filter(Boolean)
            .join(' ')
    } catch (_) {
        // ignore
    }

    return {
        propName,
        propType: rawType,
        typeDefinition,
        propDescription: jsDocComment || llmCtx,
        propDefault: required ? '-' : 'undefined',
        category: categorizeProperty(propName),
        required,
        llmContext: llmCtx,
    }
}

/**
 * Build the props array from a props node.
 *
 * - InterfaceDeclaration: own properties only (V1 behavior — inherited HTML
 *   attributes are excluded, matching the "≈15 Blend props" expectation).
 * - TypeAliasDeclaration (V2 convention: intersections of base props and
 *   Omit<React.XAttributes>): resolve through the type checker and keep only
 *   properties whose declarations live in the Blend source tree, so React's
 *   HTML attributes are dropped while props inherited from local base types
 *   (e.g. ButtonBaseProps, ModalBaseProps) are kept.
 */
function buildPropsArray(propsNode, enumsMap, enumDefinitions) {
    if (!propsNode) return []

    if (Node.isInterfaceDeclaration(propsNode)) {
        try {
            return propsNode
                .getProperties()
                .map((prop) =>
                    buildPropFromAstNode(prop, enumsMap, enumDefinitions)
                )
                .filter((p) => p.propName && p.propName !== '__index')
        } catch (_) {
            return []
        }
    }

    if (Node.isTypeAliasDeclaration(propsNode)) {
        let symbols = []
        try {
            symbols = propsNode.getType().getProperties()
        } catch (_) {
            return []
        }

        const filteredSymbols = symbols.filter((sym) => {
            try {
                const decls = sym.getDeclarations()
                if (!decls || decls.length === 0) return true
                return decls.some(
                    (d) =>
                        !d
                            .getSourceFile()
                            .getFilePath()
                            .includes('node_modules')
                )
            } catch (_) {
                return true
            }
        })

        return filteredSymbols
            .map((sym) => {
                const symName = sym.getName()

                let rawType = 'unknown'
                let required = false
                let jsDocComment = ''

                try {
                    const decls = sym.getDeclarations()
                    const propDecl = decls.find(
                        (d) =>
                            Node.isPropertySignature(d) ||
                            Node.isPropertyDeclaration(d)
                    )

                    if (propDecl) {
                        const typeNode = propDecl.getTypeNode
                            ? propDecl.getTypeNode()
                            : null
                        rawType = typeNode
                            ? typeNode.getText()
                            : sym.getTypeAtLocation(propDecl)?.getText() ||
                              'unknown'
                        required = propDecl.hasQuestionToken
                            ? !propDecl.hasQuestionToken()
                            : false

                        try {
                            const jsDocs = propDecl.getJsDocs
                                ? propDecl.getJsDocs()
                                : []
                            jsDocComment = jsDocs
                                .map((d) => d.getDescription().trim())
                                .filter(Boolean)
                                .join(' ')
                        } catch (_) {
                            // ignore
                        }
                    } else {
                        try {
                            const symType = sym.getTypeAtLocation(propsNode)
                            rawType = symType ? symType.getText() : 'unknown'
                        } catch (_) {
                            rawType = 'unknown'
                        }
                        try {
                            required = !sym.isOptional()
                        } catch (_) {
                            required = false
                        }
                    }
                } catch (_) {
                    // ignore — use defaults
                }

                // Keep type text readable for intersection-resolved props
                if (rawType.length > 120)
                    rawType = rawType.slice(0, 117) + '...'

                const typeDefinition = enumDefinitions[rawType] || rawType
                const llmCtx = autoLlmContext(symName, rawType, enumsMap)

                return {
                    propName: symName,
                    propType: rawType,
                    typeDefinition,
                    propDescription: jsDocComment || llmCtx,
                    propDefault: required ? '-' : 'undefined',
                    category: categorizeProperty(symName),
                    required,
                    llmContext: llmCtx,
                }
            })
            .filter((p) => p.propName && p.propName !== '__index')
    }

    return []
}

// ---------------------------------------------------------------------------
// Compound derivation
// ---------------------------------------------------------------------------

/**
 * Scan a component dir for `Object.assign(Root, { Header: Comp, ... })`
 * compound static declarations (CardV2, Timeline, Skeleton pattern).
 * Returns { statics: [{ name, component }], rootName }
 */
function extractObjectAssignStatics(componentDir) {
    const results = []
    for (const fp of listDirSourceFiles(componentDir)) {
        if (!fp.endsWith('.tsx')) continue
        const sf = getSourceFile(fp)
        if (!sf) continue

        for (const call of sf.getDescendantsOfKind(SyntaxKind.CallExpression)) {
            const exprText = call.getExpression().getText()
            if (exprText !== 'Object.assign') continue

            const args = call.getArguments()
            if (args.length < 2) continue
            if (!Node.isIdentifier(args[0])) continue
            if (!Node.isObjectLiteralExpression(args[1])) continue

            const rootName = args[0].getText()
            const statics = []
            for (const prop of args[1].getProperties()) {
                if (!Node.isPropertyAssignment(prop)) continue
                const name = prop.getName()
                const init = prop.getInitializerOrThrow()
                if (Node.isIdentifier(init)) {
                    statics.push({ name, component: init.getText() })
                }
            }
            if (statics.length > 0) {
                results.push({ rootName, statics })
            }
        }
    }
    return results
}

/**
 * Collect PascalCase named re-exports from a component's index.ts barrel —
 * these are the publicly importable sibling/related components
 * (IconButton, LinkButton, TabsV2List, ...).
 *
 * Filters applied:
 *   - only exports whose module specifier resolves inside the component dir
 *     (excludes re-exported enums/types from parent dirs like
 *     '../selectorV2.types')
 *   - names that declare an interface, type alias, or enum in their target
 *     file are skipped (they are types, not components)
 *   - Styled* internals and non-PascalCase names are skipped
 *
 * The list INCLUDES the component itself when the barrel exports it —
 * callers decide how to split primary vs related.
 */
function extractBarrelNamedExports(componentDir, enumsMap) {
    const barrelPath = path.join(componentDir, 'index.ts')
    const barrel = getSourceFile(barrelPath)
    if (!barrel) return []

    const names = new Set()
    for (const expDecl of barrel.getExportDeclarations()) {
        const specifier = expDecl.getModuleSpecifierValue()
        if (!specifier || !specifier.startsWith('.')) continue

        // Only consider exports sourced from inside the component dir
        const resolvedBase = path.resolve(componentDir, specifier)
        const insideDir =
            resolvedBase === componentDir ||
            resolvedBase.startsWith(componentDir + path.sep)
        if (!insideDir) continue

        // Resolve the target file to check what each name declares
        const targetFile =
            getSourceFile(`${resolvedBase}.ts`) ||
            getSourceFile(`${resolvedBase}.tsx`) ||
            getSourceFile(path.join(resolvedBase, 'index.ts'))

        for (const namedExp of expDecl.getNamedExports()) {
            const aliasOrName = namedExp.getAliasNode()
            const exportedName = aliasOrName
                ? aliasOrName.getText()
                : namedExp.getNameNode().getText()

            if (!/^[A-Z]/.test(exportedName)) continue
            if (exportedName.startsWith('Styled')) continue
            if (exportedName === 'default') continue
            if (enumsMap[exportedName]) continue

            // Skip names that declare types/enums (not components) in the
            // target file
            if (targetFile) {
                if (
                    targetFile
                        .getInterfaces()
                        .some((i) => i.getName() === exportedName)
                )
                    continue
                if (
                    targetFile
                        .getTypeAliases()
                        .some((a) => a.getName() === exportedName)
                )
                    continue
                if (
                    targetFile
                        .getEnums()
                        .some((e) => e.getName() === exportedName)
                )
                    continue
            }

            names.add(exportedName)
        }
    }

    return Array.from(names)
}

// ---------------------------------------------------------------------------
// Meta-overrides merge (unchanged behavior, new V2 override files supported)
// ---------------------------------------------------------------------------

function loadMetaOverride(componentName, primaryName) {
    // Try the primary name first (e.g. "ChartV2"), then the dir/discovery
    // name (e.g. "ChartsV2") as a fallback
    const names = primaryName ? [primaryName, componentName] : [componentName]
    for (const name of names) {
        const overridePath = path.join(
            META_OVERRIDES_DIR,
            `${name.toLowerCase()}.json`
        )
        if (fs.existsSync(overridePath)) {
            try {
                const raw = fs.readFileSync(overridePath, 'utf8')
                return JSON.parse(raw)
            } catch (err) {
                console.warn(
                    `  [WARN] Failed to parse meta-override ${overridePath}: ${err.message}`
                )
            }
        }
    }
    return null
}

function applyMetaOverride(entry, override) {
    if (!override) return entry

    if (override.componentDescription != null) {
        entry.componentDescription = override.componentDescription
    }
    if (Array.isArray(override.features)) {
        entry.features = override.features
    }
    if (override.compositionPattern !== undefined) {
        entry.compositionPattern = override.compositionPattern
    }
    if (Array.isArray(override.usageExamples)) {
        entry.usageExamples = override.usageExamples
    }
    if (override.darkModeCapable !== undefined) {
        entry.darkModeCapable = override.darkModeCapable
    }

    if (override.propOverrides && typeof override.propOverrides === 'object') {
        entry.props = entry.props.map((prop) => {
            const propOvr = override.propOverrides[prop.propName]
            if (!propOvr) return prop
            return {
                ...prop,
                ...(propOvr.llmContext !== undefined
                    ? { llmContext: propOvr.llmContext }
                    : {}),
                ...(propOvr.propDescription !== undefined
                    ? { propDescription: propOvr.propDescription }
                    : {}),
                ...(propOvr.propDefault !== undefined
                    ? { propDefault: propOvr.propDefault }
                    : {}),
            }
        })
    }

    if (Array.isArray(override.additionalProps)) {
        for (const newProp of override.additionalProps) {
            if (!entry.props.find((p) => p.propName === newProp.propName)) {
                entry.props.push(newProp)
            }
        }
    }

    return entry
}

// ---------------------------------------------------------------------------
// Component entry builder
// ---------------------------------------------------------------------------

function buildComponentEntry(discovered) {
    const { name, dir, generation } = discovered
    const componentDir = path.join(COMPONENTS_DIR, dir)

    const { enumsMap, enumDefinitions } = extractEnumsFromDir(componentDir)

    // -----------------------------------------------------------------
    // Resolve the primary export name from the barrel.
    //
    // The directory name usually matches the exported component, but some
    // barrels export a differently-named primary (ChartsV2 dir → ChartV2,
    // SelectV2 dir → SelectItemV2). Codegen import correctness depends on
    // using the real export name.
    // -----------------------------------------------------------------
    const barrelNames = extractBarrelNamedExports(componentDir, enumsMap)
    let primaryName = name
    if (barrelNames.length > 0 && !barrelNames.includes(name)) {
        primaryName = barrelNames[0]
        console.log(
            `  [INFO] ${name}: barrel exports ${primaryName} as primary (dir name kept as alias)`
        )
    }

    // Main props — search the whole dir so types split across files
    // (modalV2.types.ts re-exporting modalV2.base.types.ts) still resolve
    const propsTypeName =
        PROPS_NAME_EXCEPTIONS[primaryName] ||
        PROPS_NAME_EXCEPTIONS[name] ||
        `${primaryName}Props`
    const propsNode = findPropsNodeByName(propsTypeName, componentDir)
    const props = buildPropsArray(propsNode, enumsMap, enumDefinitions)

    // Fallback for infrastructure modules (e.g. SelectV2 exports
    // SelectItemV2): use the first barrel-exported component with a Props
    // declaration in the dir
    if (props.length === 0) {
        for (const candidate of barrelNames) {
            if (candidate === primaryName) continue
            const node = findPropsNodeAnywhere(candidate, componentDir)
            if (node) {
                const candidateProps = buildPropsArray(
                    node,
                    enumsMap,
                    enumDefinitions
                )
                if (candidateProps.length > 0) {
                    console.log(
                        `  [INFO] ${name}: using ${candidate}Props as primary props`
                    )
                    props.push(...candidateProps)
                    break
                }
            }
        }
    }

    // Compound derivation
    const staticsResults = extractObjectAssignStatics(componentDir)
    const statics = staticsResults.length > 0 ? staticsResults[0].statics : []
    const authoredSubs =
        V1_COMPOUNDS[name]?.subComponents || V2_COMPOUND_ADDITIONS[name] || []

    const staticSubNames = statics.map((s) => `${primaryName}.${s.name}`)
    const subComponents = [...new Set([...authoredSubs, ...staticSubNames])]
    const isCompound = subComponents.length > 0

    // Related components from the barrel (authored sub-components excluded —
    // they are already in subComponents)
    const relatedComponents = barrelNames.filter(
        (n) => n !== primaryName && !authoredSubs.includes(n)
    )

    // Sub-component props: for authored subs and statics, extract props from
    // the underlying declarations where available
    const subComponentProps = {}
    const collectPropsFor = (lookupName, storeName) => {
        if (subComponentProps[storeName]) return
        const exception = PROPS_NAME_EXCEPTIONS[lookupName]
        const node = exception
            ? findPropsNodeByName(exception, componentDir)
            : findPropsNodeAnywhere(lookupName, componentDir)
        if (node) {
            subComponentProps[storeName] = buildPropsArray(
                node,
                enumsMap,
                enumDefinitions
            )
        }
    }
    for (const sub of authoredSubs) collectPropsFor(sub, sub)
    for (const s of statics)
        collectPropsFor(s.component, `${primaryName}.${s.name}`)
    for (const rel of relatedComponents) collectPropsFor(rel, rel)

    // Deprecation metadata
    const successor = generation === 'v1' ? SUCCESSOR_MAP[name] || null : null
    const deprecated = generation === 'v1' && successor !== null
    const darkModeCapable =
        generation === 'v2' ? true : V1_DARK_MODE.includes(name)

    // Composition pattern (meta-overrides can replace this)
    let compositionPattern = null
    if (isCompound) {
        const sample = subComponents
            .slice(0, 2)
            .map((s) => `  <${s}>...</${s}>`)
            .join('\n')
        compositionPattern = `<${primaryName}>\n${sample}\n</${primaryName}>`
    }

    const entry = {
        componentName: primaryName,
        componentDescription: `A ${primaryName} component for the Blend design system.`,
        category: getCategory(primaryName),
        generation,
        deprecated,
        successor,
        darkModeCapable,
        features:
            generation === 'v2'
                ? [
                      'Dark mode support',
                      'Responsive design tokens',
                      'Accessible by default',
                  ]
                : ['Customizable appearance and behavior', 'Accessible design'],
        isCompound,
        subComponents,
        relatedComponents,
        compositionPattern,
        imports: {
            components: [primaryName, ...authoredSubs],
            enums: Object.keys(enumsMap),
            types: [propsTypeName],
        },
        enums: enumsMap,
        props,
        subComponentProps,
        usageExamples: [
            {
                title: `Basic ${primaryName}`,
                description: `Basic usage of ${primaryName}`,
                code: `<${primaryName} />`,
            },
        ],
    }

    return entry
}

/** Build a minimal manifest entry for a V1 compound sub-component. */
function buildSubComponentEntry(subName, parentName, subProps, parentEnums) {
    return {
        componentName: subName,
        componentDescription: `${subName} is a sub-component of ${parentName}. Always use it as a child of <${parentName}>.`,
        category: getCategory(parentName),
        generation: 'v1',
        deprecated: false,
        successor: null,
        darkModeCapable: V1_DARK_MODE.includes(parentName),
        features: [`Must be used as a child of ${parentName}`],
        isCompound: false,
        subComponents: [],
        relatedComponents: [],
        compositionPattern: null,
        imports: {
            components: [parentName, subName],
            enums: Object.keys(parentEnums || {}),
            types: [`${subName}Props`],
        },
        enums: parentEnums || {},
        props: subProps || [],
        subComponentProps: {},
        usageExamples: [
            {
                title: `${subName} usage`,
                description: `${subName} must be used inside <${parentName}>`,
                code: `<${parentName}>\n  <${subName} />\n</${parentName}>`,
            },
        ],
    }
}

// ---------------------------------------------------------------------------
// Theming section
// ---------------------------------------------------------------------------

/** Extract component token slot names from the useComponentToken switch. */
function extractTokenSlots() {
    const sf = getSourceFile(USE_COMPONENT_TOKEN_PATH)
    if (!sf) {
        console.warn('  [WARN] Could not parse useComponentToken.ts')
        return []
    }

    const slots = []
    for (const switchStmt of sf.getDescendantsOfKind(
        SyntaxKind.SwitchStatement
    )) {
        for (const clause of switchStmt.getClauses()) {
            if (!Node.isCaseClause(clause)) continue
            const expr = clause.getExpression()
            if (Node.isStringLiteral(expr)) {
                slots.push(expr.getLiteralText())
            }
        }
    }
    return [...new Set(slots)].sort()
}

/** Extract V2 token factory slot names from the token-engine resolvers. */
function extractV2ResolverSlots() {
    const sf = getSourceFile(TOKEN_ENGINE_RESOLVE_PATH)
    if (!sf) {
        console.warn('  [WARN] Could not parse resolve-all-tokens.ts')
        return []
    }

    for (const varDecl of sf.getVariableDeclarations()) {
        if (varDecl.getName() !== 'V2_RESOLVERS') continue
        const init = varDecl.getInitializer()
        if (init && Node.isObjectLiteralExpression(init)) {
            return init
                .getProperties()
                .filter((p) => Node.isPropertyAssignment(p))
                .map((p) => p.getName())
        }
    }
    return []
}

function buildThemingSection(components) {
    const tokenSlots = extractTokenSlots()
    const v2ResolverSlots = extractV2ResolverSlots()
    const v2SlotSet = new Set(v2ResolverSlots)

    // Slot → component-name mapping. Match against actual manifest entries
    // (case-insensitive, ignoring underscores) so acronym names like
    // OTP_INPUT → OTPInput and KEYVALUEPAIR → KeyValuePair resolve correctly.
    // Slots shared by multiple components or not publicly exported map to
    // their primary consumer or null.
    const SLOT_COMPONENT_FIXUPS = {
        CALENDAR: 'DateRangePicker', // shared: DateRangePicker, SingleDatePicker, TimePicker
        MOBILE_NAVIGATION: 'Sidebar',
        MOBILE_NAVIGATION_V2: 'SidebarV2',
        TABLE: 'DataTable',
        SELECT: null, // V1 Select dir exists but is not exported from main.ts
        TIME_PICKER: 'TimePicker',
        CHAT_INPUTV2_MOBILE: 'ChatInputV2',
        TAGS: 'Tag', // V1 Tags dir exports Tag as primary
        CHARTSV2: 'ChartV2', // slot uses plural CHARTSV2; component is singular
    }
    const lowerToComponent = {}
    for (const compName of Object.keys(components)) {
        lowerToComponent[compName.toLowerCase()] = compName
    }
    const slotToComponent = {}
    for (const slot of tokenSlots) {
        if (slot in SLOT_COMPONENT_FIXUPS) {
            const fixed = SLOT_COMPONENT_FIXUPS[slot]
            if (fixed) slotToComponent[slot] = fixed
            continue
        }
        const normalized = slot.replace(/_/g, '').toLowerCase()
        const exact = lowerToComponent[normalized]
        if (exact) {
            slotToComponent[slot] = exact
            continue
        }
        // Fallback: try without a V2 suffix
        const noV2 = normalized.replace(/v2$/, '')
        const baseMatch = lowerToComponent[noV2]
        if (baseMatch) {
            slotToComponent[slot] = lowerToComponent[`${noV2}v2`] || baseMatch
            continue
        }
        // Naive conversion as last resort
        const hasV2 = /_?V2$/.test(slot)
        const base = slot.replace(/_?V2$/, '')
        const comp = base
            .split('_')
            .filter((p) => p)
            .map((p) => p.charAt(0) + p.slice(1).toLowerCase())
            .join('')
        slotToComponent[slot] = hasV2 ? `${comp}V2` : comp
    }

    return {
        themes: { LIGHT: 'light', DARK: 'dark' },
        description:
            'Blend components are themed through ThemeProvider. V2 components support dark mode natively; component token overrides are deep-merged on top of the active theme defaults so consumers can provide only the token paths they want to change. Components also work without a ThemeProvider (a default light token set is used).',
        themeProvider: {
            props: [
                {
                    propName: 'children',
                    propType: 'React.ReactNode',
                    propDescription: 'App content wrapped by the provider',
                },
                {
                    propName: 'foundationTokens',
                    propType: 'Partial<FoundationTokenType>',
                    propDescription:
                        'Override foundation tokens (colors, spacing, shadows, borders) — deep-merged with defaults',
                },
                {
                    propName: 'componentTokens',
                    propType: 'Record<string, Partial<ResponsiveXTokens>>',
                    propDescription:
                        'Per-component token overrides, keyed by slot name (e.g. BUTTONV2). Deep-merged on top of the active theme defaults',
                },
                {
                    propName: 'theme',
                    propType: 'Theme.LIGHT | Theme.DARK',
                    propDescription:
                        'Active color scheme. V2 components resolve both palettes; most V1 components are light-only',
                },
                {
                    propName: 'target',
                    propType: 'HTMLElement | Document | ShadowRoot',
                    propDescription:
                        'Enables Shadow DOM support via ShadowAware style injection',
                },
            ],
            example: `import { ThemeProvider, Theme } from '@juspay/blend-design-system'

<ThemeProvider theme={Theme.DARK}>
    <App />
</ThemeProvider>`,
            componentTokenOverrideExample: `import { ThemeProvider } from '@juspay/blend-design-system'

// Override only the token paths you want to change —
// everything else keeps the active theme's values
<ThemeProvider
    componentTokens={{
        BUTTONV2: {
            sm: { backgroundColor: 'brand.primary' },
            lg: { backgroundColor: 'brand.primary' },
        },
    }}
>
    <App />
</ThemeProvider>`,
        },
        breakpoints: {
            sm: 320,
            lg: 1024,
            note: "useBreakPoints maps 320–1023px to 'sm'; everything else (including below 320) returns 'lg'. Component tokens are responsive objects keyed by breakpoint: { sm: {...}, lg: {...} }.",
        },
        componentTokenSlots: tokenSlots,
        slotToComponent,
        v2TokenFactorySlots: v2ResolverSlots,
        v2SlotSetNote: `Slots in v2TokenFactorySlots can be re-resolved for a brand via the token engine (${v2SlotSet.size} of ${tokenSlots.length} slots).`,
    }
}

// ---------------------------------------------------------------------------
// Migration section (auto V1→V2 prop diff + authored notes)
// ---------------------------------------------------------------------------

function buildMigrations(components) {
    const migrations = {}

    for (const [name, entry] of Object.entries(components)) {
        const successorName = entry.successor
        if (!successorName) continue
        const successor = components[successorName]
        if (!successor) {
            console.warn(
                `  [WARN] Migration: successor ${successorName} for ${name} not found in manifest`
            )
            continue
        }

        const v1Props = new Set((entry.props || []).map((p) => p.propName))
        const v2Props = new Set((successor.props || []).map((p) => p.propName))

        const kept = []
        const removed = []
        const added = []

        for (const p of entry.props || []) {
            if (v2Props.has(p.propName)) {
                kept.push({ prop: p.propName, status: 'kept' })
            } else {
                removed.push({ prop: p.propName, status: 'removed' })
            }
        }
        for (const p of successor.props || []) {
            if (!v1Props.has(p.propName)) {
                added.push({ prop: p.propName, status: 'added' })
            }
        }

        const notes = MIGRATION_NOTES[name] || {}

        migrations[name] = {
            successor: successorName,
            additionalSuccessors: SUCCESSOR_EXTRA_MAP[name] || [],
            summary:
                notes.summary ||
                `Migrate ${name} to ${successorName}. ${removed.length} prop(s) removed, ${added.length} prop(s) added.`,
            propMappings: [...kept, ...removed, ...added],
            example: {
                before: `<${name} />`,
                after: `<${successorName} />`,
            },
        }
    }

    return migrations
}

// ---------------------------------------------------------------------------
// Token extraction (unchanged from v2 generator)
// ---------------------------------------------------------------------------

function evaluateLiteral(node) {
    if (
        Node.isAsExpression(node) ||
        Node.isSatisfiesExpression(node) ||
        Node.isParenthesizedExpression(node) ||
        Node.isTypeAssertion(node)
    ) {
        return evaluateLiteral(node.getExpression())
    }
    if (
        Node.isStringLiteral(node) ||
        Node.isNoSubstitutionTemplateLiteral(node)
    ) {
        return node.getLiteralValue()
    }
    if (Node.isNumericLiteral(node)) return node.getLiteralValue()
    if (Node.isTrueLiteral(node)) return true
    if (Node.isFalseLiteral(node)) return false
    if (Node.isNullLiteral(node)) return null
    if (
        Node.isPrefixUnaryExpression(node) &&
        node.getOperatorToken() === SyntaxKindMinus &&
        Node.isNumericLiteral(node.getOperand())
    ) {
        return -node.getOperand().getLiteralValue()
    }
    if (Node.isArrayLiteralExpression(node)) {
        return node.getElements().map(evaluateLiteral)
    }
    if (Node.isObjectLiteralExpression(node)) {
        const result = {}
        for (const prop of node.getProperties()) {
            if (!Node.isPropertyAssignment(prop)) {
                throw new Error(`Unsupported property: ${prop.getKindName()}`)
            }
            const nameNode = prop.getNameNode()
            const key =
                Node.isStringLiteral(nameNode) ||
                Node.isNumericLiteral(nameNode)
                    ? String(nameNode.getLiteralValue())
                    : nameNode.getText()
            result[key] = evaluateLiteral(prop.getInitializerOrThrow())
        }
        return result
    }
    throw new Error(`Unsupported expression: ${node.getKindName()}`)
}

function extractTokenObject(filePath) {
    if (!fs.existsSync(filePath)) {
        console.warn(`  [WARN] Token file not found: ${filePath}`)
        return {}
    }

    try {
        const sourceFile = getSourceFile(filePath)
        if (!sourceFile) return {}

        for (const varDecl of sourceFile.getVariableDeclarations()) {
            const initializer = varDecl.getInitializer()
            if (!initializer) continue

            const initText = initializer.getText()
            if (!initText.trim().startsWith('{')) continue

            try {
                const obj = evaluateLiteral(initializer)
                if (obj && typeof obj === 'object') return obj
            } catch (_) {
                // Fall through to regex-based approach
            }
        }

        return extractTokensViaRegex(filePath)
    } catch (err) {
        console.warn(
            `  [WARN] Token extraction error for ${filePath}: ${err.message}`
        )
        return extractTokensViaRegex(filePath)
    }
}

function extractTokensViaRegex(filePath) {
    const result = {}
    try {
        const content = fs.readFileSync(filePath, 'utf8')
        const kvRegex = /(\w+)\s*:\s*(['"`])(.*?)\2/g
        let m
        while ((m = kvRegex.exec(content)) !== null) {
            const key = m[1]
            const value = m[3]
            if (['import', 'from', 'type', 'const', 'export'].includes(key))
                continue
            result[key] = value
        }
    } catch (_) {
        // ignore
    }
    return result
}

function extractTokens() {
    const tokenFiles = {
        colors: path.join(TOKENS_DIR, 'color.tokens.ts'),
        spacing: path.join(TOKENS_DIR, 'unit.tokens.ts'),
        borders: path.join(TOKENS_DIR, 'border.tokens.ts'),
        shadows: path.join(TOKENS_DIR, 'shadows.tokens.ts'),
        typography: path.join(TOKENS_DIR, 'font.tokens.ts'),
    }

    const tokens = {}
    for (const [key, filePath] of Object.entries(tokenFiles)) {
        console.log(`  Extracting token: ${key}`)
        tokens[key] = extractTokenObject(filePath)
    }
    return tokens
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

async function generateManifest() {
    console.log('=== generateManifest.js (schema v3) ===')
    console.log(`Components dir : ${COMPONENTS_DIR}`)
    console.log(`Tokens dir     : ${TOKENS_DIR}`)
    console.log(`Meta overrides : ${META_OVERRIDES_DIR}`)
    console.log(`Output         : ${OUTPUT_PATH}`)
    console.log()

    if (!fs.existsSync(COMPONENTS_DIR)) {
        throw new Error(`Components directory not found: ${COMPONENTS_DIR}`)
    }

    // -----------------------------------------------------------------------
    // Discover components from main.ts
    // -----------------------------------------------------------------------

    const discovered = discoverComponents()
    console.log(
        `Discovered ${discovered.length} public components from main.ts`
    )
    const v2Count = discovered.filter((d) => d.generation === 'v2').length
    console.log(`  V1: ${discovered.length - v2Count}, V2: ${v2Count}`)
    console.log()

    const components = {}
    const aliases = {}

    for (const disc of discovered) {
        console.log(`Processing ${disc.name} (${disc.generation})...`)

        const componentDir = path.join(COMPONENTS_DIR, disc.dir)
        if (!fs.existsSync(componentDir)) {
            console.warn(
                `  [WARN] Directory not found, skipping: ${componentDir}`
            )
            continue
        }

        try {
            const entry = buildComponentEntry(disc)
            const override = loadMetaOverride(disc.name, entry.componentName)
            const finalEntry = applyMetaOverride(entry, override)

            // Key the manifest by the primary export name; keep the
            // directory name as an alias when it differs (ChartsV2 → ChartV2)
            const entryKey = finalEntry.componentName
            if (components[entryKey] && entryKey !== disc.name) {
                console.warn(
                    `  [WARN] ${entryKey} already registered — keeping dir name ${disc.name} as key`
                )
                finalEntry.componentName = disc.name
                components[disc.name] = finalEntry
            } else {
                components[entryKey] = finalEntry
                if (entryKey !== disc.name && !aliases[disc.name]) {
                    aliases[disc.name] = { parent: entryKey }
                }
            }

            // Register aliases for related/sub components so the runtime can
            // resolve them to their parent entry
            for (const rel of finalEntry.relatedComponents || []) {
                if (!components[rel] && !aliases[rel]) {
                    aliases[rel] = { parent: finalEntry.componentName }
                }
            }
            for (const sub of finalEntry.subComponents || []) {
                if (sub.includes('.')) continue // statics resolve via parent
                if (!components[sub] && !aliases[sub]) {
                    aliases[sub] = { parent: finalEntry.componentName }
                }
            }

            // Register V1 compound sub-components as top-level entries
            // (preserves v2 manifest behavior for AccordionItem etc.)
            const authoredSubs = V1_COMPOUNDS[disc.name]?.subComponents
            if (authoredSubs) {
                for (const subName of authoredSubs) {
                    if (!components[subName]) {
                        const subProps =
                            finalEntry.subComponentProps[subName] || []
                        const subEntry = buildSubComponentEntry(
                            subName,
                            disc.name,
                            subProps,
                            entry.enums || {}
                        )
                        const subOverride = loadMetaOverride(subName)
                        components[subName] = applyMetaOverride(
                            subEntry,
                            subOverride
                        )
                    }
                }
            }
        } catch (err) {
            console.error(
                `  [ERROR] Failed to process ${disc.name}: ${err.message}`
            )
            components[disc.name] = buildEmptyEntry(disc)
        }
    }

    // -----------------------------------------------------------------------
    // Coverage report: every discovered component must have an entry
    // -----------------------------------------------------------------------

    const missing = discovered.filter(
        (d) => !components[d.name] && !aliases[d.name]
    )
    if (missing.length > 0) {
        console.warn(
            `\n[COVERAGE] Missing entries for: ${missing.map((m) => m.name).join(', ')}`
        )
    }
    const noProps = Object.values(components).filter(
        (c) => !c.props || c.props.length === 0
    )
    if (noProps.length > 0) {
        console.log(
            `\n[COVERAGE] Entries with 0 props (${noProps.length}): ${noProps
                .map((c) => c.componentName)
                .join(', ')}`
        )
    }

    // -----------------------------------------------------------------------
    // Migrations + theming
    // -----------------------------------------------------------------------

    console.log('\nBuilding migration map...')
    const migrations = buildMigrations(components)
    console.log(`  ${Object.keys(migrations).length} V1→V2 migrations mapped`)

    console.log('Building theming section...')
    const theming = buildThemingSection(components)

    // -----------------------------------------------------------------------
    // Extract tokens
    // -----------------------------------------------------------------------

    console.log('\nExtracting design tokens...')
    let tokens = {
        colors: {},
        spacing: {},
        borders: {},
        shadows: {},
        typography: {},
    }
    try {
        tokens = extractTokens()
    } catch (err) {
        console.error(`  [ERROR] Token extraction failed: ${err.message}`)
    }

    // -----------------------------------------------------------------------
    // Build final manifest
    // -----------------------------------------------------------------------

    let blendPackageVersion = null
    try {
        const blendPkgPath = path.resolve(__dirname, '../blend/package.json')
        const blendPkg = JSON.parse(fs.readFileSync(blendPkgPath, 'utf-8'))
        blendPackageVersion = blendPkg.version || null
    } catch (_) {}

    const manifest = {
        version: '3.0.0',
        packageName: '@juspay/blend-design-system',
        blendPackageVersion,
        generatedAt: new Date().toISOString(),
        components,
        aliases,
        migrations,
        theming,
        tokens,
    }

    try {
        fs.writeFileSync(OUTPUT_PATH, JSON.stringify(manifest, null, 2), 'utf8')
    } catch (err) {
        throw new Error(`Failed to write manifest.json: ${err.message}`)
    }

    const count = Object.keys(components).length
    console.log(`\n✅ manifest.json generated with ${count} components`)
    console.log(`   Written to: ${OUTPUT_PATH}`)
    console.log(`   Aliases: ${Object.keys(aliases).length}`)
    console.log(`   Migrations: ${Object.keys(migrations).length}`)
    console.log(`   Token slots: ${theming.componentTokenSlots.length}`)
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a minimal empty entry so manifest is always structurally valid. */
function buildEmptyEntry(discovered) {
    const { name, generation } = discovered
    const successor = generation === 'v1' ? SUCCESSOR_MAP[name] || null : null
    return {
        componentName: name,
        componentDescription: `A ${name} component for the Blend design system.`,
        category: getCategory(name),
        generation,
        deprecated: generation === 'v1' && successor !== null,
        successor,
        darkModeCapable: generation === 'v2',
        features: [],
        isCompound: false,
        subComponents: [],
        relatedComponents: [],
        compositionPattern: null,
        imports: {
            components: [name],
            enums: [],
            types: [`${name}Props`],
        },
        enums: {},
        props: [],
        subComponentProps: {},
        usageExamples: [
            {
                title: `Basic ${name}`,
                description: `Basic usage of ${name}`,
                code: `<${name} />`,
            },
        ],
    }
}

// ---------------------------------------------------------------------------
// Run guard
// ---------------------------------------------------------------------------

if (import.meta.url === `file://${process.argv[1]}`) {
    generateManifest().catch(console.error)
}

export { generateManifest }
