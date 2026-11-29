#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
    McpError,
    ErrorCode,
} from '@modelcontextprotocol/sdk/types.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import { validateComponentUsage } from './validators.js'

// ---------------------------------------------------------------------------
// Module-level setup
// ---------------------------------------------------------------------------

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const BLEND_LIBRARY_PACKAGE_NAME =
    process.env.BLEND_LIBRARY_PACKAGE_NAME || '@juspay/blend-design-system'

// Read own package.json for version info
let SERVER_VERSION = '3.0.0'
let SDK_VERSION = 'unknown'
try {
    const ownPkg = JSON.parse(
        fs.readFileSync(path.join(__dirname, 'package.json'), 'utf-8')
    )
    SERVER_VERSION = ownPkg.version || SERVER_VERSION
} catch (_) {}
try {
    const sdkPkg = JSON.parse(
        fs.readFileSync(
            path.join(
                __dirname,
                'node_modules/@modelcontextprotocol/sdk/package.json'
            ),
            'utf-8'
        )
    )
    SDK_VERSION = sdkPkg.version || SDK_VERSION
} catch (_) {}

// Load manifest.json at startup
let manifest = { components: {}, tokens: {} }
const manifestPath = path.join(__dirname, 'manifest.json')
try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
} catch (err) {
    console.error(
        `[WARN] Could not load manifest.json at ${manifestPath}: ${err.message}`
    )
    console.error(
        '[WARN] Continuing with empty manifest — component data will be unavailable.'
    )
}

console.error(`[INFO] Blend MCP Server v${SERVER_VERSION}`)
console.error(
    `[INFO] Manifest components: ${Object.keys(manifest.components || {}).length}`
)
console.error(`[INFO] Package: ${BLEND_LIBRARY_PACKAGE_NAME}`)

// ---------------------------------------------------------------------------
// Case-insensitive component lookup helper
// ---------------------------------------------------------------------------

function findComponent(manifest, name) {
    if (!name || !manifest.components) return null
    // Exact match first
    if (manifest.components[name]) return manifest.components[name]
    // Case-insensitive match
    const lower = name.toLowerCase()
    const key = Object.keys(manifest.components).find(
        (k) => k.toLowerCase() === lower
    )
    if (key) return manifest.components[key]
    // Alias resolution (e.g. "Tags" → "Tag", "ChartsV2" → "ChartV2")
    const aliases = manifest.aliases || {}
    if (aliases[name]) {
        const parent = aliases[name].parent
        if (parent && manifest.components[parent])
            return manifest.components[parent]
    }
    // Case-insensitive alias match
    const aliasKey = Object.keys(aliases).find((k) => k.toLowerCase() === lower)
    if (aliasKey) {
        const parent = aliases[aliasKey].parent
        if (parent && manifest.components[parent])
            return manifest.components[parent]
    }
    return null
}

function findComponentKey(manifest, name) {
    if (!name || !manifest.components) return null
    if (manifest.components[name]) return name
    const lower = name.toLowerCase()
    const exact = Object.keys(manifest.components).find(
        (k) => k.toLowerCase() === lower
    )
    if (exact) return exact
    // Alias resolution
    const aliases = manifest.aliases || {}
    if (aliases[name]?.parent && manifest.components[aliases[name].parent])
        return aliases[name].parent
    const aliasKey = Object.keys(aliases).find((k) => k.toLowerCase() === lower)
    if (aliasKey && aliases[aliasKey]?.parent) return aliases[aliasKey].parent
    return null
}

// ---------------------------------------------------------------------------
// JSX generation helpers (preserved from original index.js)
// ---------------------------------------------------------------------------

// Escape a raw string for safe embedding inside a double-quoted JSX
// attribute. Backslashes must be escaped first so sequences like C:\"
// cannot smuggle a closing quote through as \" in the generated JSX.
function escapeJsxString(value) {
    return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

function formatPropValue(value, propTypeString) {
    const normalizedPropType = propTypeString
        ?.toLowerCase()
        .replace(/\s*\|\s*undefined$/, '')
        .trim()

    if (typeof value === 'string') {
        // Object-like strings ("{ marginLeft: '10px' }") need outer braces
        // to become a valid JSX expression: style={{ marginLeft: '10px' }}
        if (value.startsWith('{') && value.endsWith('}')) {
            return `{${value}}`
        }
        // Array-like strings ("[1, 2, 3]") become JSX expressions: {[1, 2, 3]}
        if (value.startsWith('[') && value.endsWith(']')) {
            return `{${value}}`
        }
        // If we know the type is string, quote it
        if (
            normalizedPropType === 'string' ||
            (normalizedPropType && normalizedPropType.includes("'"))
        ) {
            return `"${escapeJsxString(value)}"`
        }
        // Without type info: enum refs (Foo.BAR) stay expressions, everything
        // else is a plain string and must be quoted
        if (!normalizedPropType) {
            if (/^[A-Z][A-Za-z0-9]*\.[A-Z_][A-Z0-9_]*$/.test(value)) {
                return `{${value}}`
            }
            return `"${escapeJsxString(value)}"`
        }
        return `{${value}}`
    }

    if (typeof value === 'boolean') return `{${value}}`
    if (typeof value === 'number') return `{${value}}`
    if (typeof value === 'object') return `{${JSON.stringify(value)}}`

    return `{${String(value)}}`
}

function _generateSingleComponentJSX(
    componentName,
    componentProps,
    childrenInput
) {
    if (!componentName || typeof componentName !== 'string') {
        throw new McpError(
            ErrorCode.InvalidParams,
            'Missing or invalid componentName for (child) component.'
        )
    }
    if (!componentProps || typeof componentProps !== 'object') {
        throw new McpError(
            ErrorCode.InvalidParams,
            'Missing or invalid props for (child) component.'
        )
    }

    // Build a propType map from the manifest so formatPropValue can quote strings correctly
    const comp = findComponent(manifest, componentName)
    const propTypeMap = {}
    if (comp?.props) {
        comp.props.forEach((p) => {
            propTypeMap[p.propName] = p.propType
        })
    }

    let propsString = ''
    for (const [key, value] of Object.entries(componentProps)) {
        if (typeof value === 'boolean' && value === true) {
            propsString += ` ${key}`
        } else {
            propsString += ` ${key}=${formatPropValue(value, propTypeMap[key] || '')}`
        }
    }

    let childrenContent = ''
    if (typeof childrenInput === 'string') {
        childrenContent =
            childrenInput.trim() !== ''
                ? `\n  ${childrenInput
                      .split('\n')
                      .map((line) => `  ${line}`)
                      .join('\n')}\n`
                : ''
    } else if (Array.isArray(childrenInput)) {
        childrenContent =
            '\n' +
            childrenInput
                .map((childReq) =>
                    _generateSingleComponentJSX(
                        childReq.componentName,
                        childReq.props,
                        childReq.children
                    )
                        .split('\n')
                        .map((line) => `  ${line}`)
                        .join('\n')
                )
                .join('\n') +
            '\n'
    }

    let componentCode = `<${componentName}${propsString.trimEnd()}`
    if (childrenContent) {
        componentCode += `>${childrenContent}</${componentName}>`
    } else {
        componentCode += ` />`
    }
    return componentCode
}

/**
 * Escape a string for safe use inside a Markdown table cell.
 * Backslashes must be escaped first, then pipe characters, then newlines
 * replaced with spaces so the table row stays on a single line.
 */
function escapeMdTableCell(value) {
    return String(value ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/\|/g, '\\|')
        .replace(/\n/g, ' ')
}

function groupPropsByCategory(props) {
    const grouped = {}
    props.forEach((prop) => {
        const category = prop.category || prop.propCategory || 'General'
        if (!grouped[category]) {
            grouped[category] = []
        }
        grouped[category].push(prop)
    })
    return grouped
}

// ---------------------------------------------------------------------------
// Scaffold generators (preserved from original index.js)
// ---------------------------------------------------------------------------

function generateFintechKpiSummaryWithChart(options, includeImports) {
    if (options.title && typeof options.title !== 'string')
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.title must be a string.'
        )
    if (options.kpis) {
        if (
            !Array.isArray(options.kpis) ||
            !options.kpis.every(
                (kpi) =>
                    typeof kpi === 'object' &&
                    kpi !== null &&
                    typeof kpi.title === 'string' &&
                    typeof kpi.value === 'string'
            )
        ) {
            throw new McpError(
                ErrorCode.InvalidParams,
                "options.kpis must be an array of objects with string 'title' and 'value'."
            )
        }
    }
    if (options.chartRawData && !Array.isArray(options.chartRawData)) {
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.chartRawData must be an array.'
        )
    }
    if (options.chartXKey && typeof options.chartXKey !== 'string') {
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.chartXKey must be a string.'
        )
    }
    if (
        options.chartYKeys &&
        (!Array.isArray(options.chartYKeys) ||
            !options.chartYKeys.every((key) => typeof key === 'string'))
    ) {
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.chartYKeys must be an array of strings.'
        )
    }
    if (
        options.chartType &&
        !['line', 'bar', 'pie'].includes(options.chartType.toLowerCase())
    ) {
        throw new McpError(
            ErrorCode.InvalidParams,
            "options.chartType must be 'line', 'bar', or 'pie'."
        )
    }
    ;['xAxisLabel', 'yAxisLabel', 'chartHeaderSlotString'].forEach((key) => {
        if (options[key] && typeof options[key] !== 'string') {
            throw new McpError(
                ErrorCode.InvalidParams,
                `options.${key} must be a string.`
            )
        }
    })

    const {
        title = 'Financial Overview',
        kpis = [
            {
                title: 'Total Revenue',
                value: '$1.2M',
                changeValue: 15,
                changeDirection: 'positive',
                variant: 'NUMBER',
            },
            {
                title: 'Net Profit',
                value: '$300K',
                changeValue: 8,
                changeDirection: 'positive',
                variant: 'NUMBER',
            },
            {
                title: 'Active Users',
                value: '1,500',
                changeValue: 2,
                changeDirection: 'negative',
                variant: 'NUMBER',
            },
        ],
        chartRawData = [
            { month: 'Jan', sales: 120000, profit: 70000 },
            { month: 'Feb', sales: 150000, profit: 90000 },
        ],
        chartXKey = 'month',
        chartYKeys = ['sales', 'profit'],
        chartType = 'line',
        xAxisLabel = options.chartXKey || 'Category',
        yAxisLabel = 'Value',
        chartHeaderSlotString = options.chartTitle || 'Chart Overview',
    } = options

    const kpiCardsString = kpis
        .map((kpi) => {
            const changeTypeVal =
                kpi.changeDirection === 'positive'
                    ? 'StatCardV2ChangeType.INCREASE'
                    : kpi.changeDirection === 'negative'
                      ? 'StatCardV2ChangeType.DECREASE'
                      : undefined
            const statCardVariantVal =
                kpi.variant &&
                ['LINE', 'PROGRESS_BAR', 'BAR', 'NUMBER'].includes(
                    kpi.variant.toUpperCase()
                )
                    ? kpi.variant.toUpperCase() === 'LINE'
                        ? 'StatCardV2Variant.CHART'
                        : kpi.variant.toUpperCase() === 'BAR'
                          ? 'StatCardV2Variant.CHART'
                          : `StatCardV2Variant.${kpi.variant.toUpperCase()}`
                    : 'StatCardV2Variant.NUMBER'

            let changePropString = ''
            if (changeTypeVal && kpi.changeValue !== undefined) {
                changePropString = `change={{ value: '${Math.abs(Number(kpi.changeValue))}', changeType: ${changeTypeVal} }}`
            }

            let chartDataPropString = ''
            if (
                kpi.chartData &&
                statCardVariantVal === 'StatCardV2Variant.CHART'
            ) {
                const chartDataContent = Array.isArray(kpi.chartData)
                    ? kpi.chartData
                          .map(
                              (dp) =>
                                  `{label: "${dp.label}", value: ${dp.value}}`
                          )
                          .join(', ')
                    : '[]'
                chartDataPropString = `options={{ data: [${chartDataContent}] }}`
            }

            let progressValuePropString = ''
            if (
                kpi.progressValue !== undefined &&
                statCardVariantVal === 'StatCardV2Variant.PROGRESS_BAR'
            ) {
                progressValuePropString = `progressValue={${Number(kpi.progressValue)}}`
            }

            return `      <div style={{ flex: 1, minWidth: '200px' }}>
        <StatCardV2
          title="${kpi.title}"
          value="${kpi.value}"
          variant={${statCardVariantVal}}
          ${changePropString}
          ${chartDataPropString}
          ${progressValuePropString}
        />
      </div>`
        })
        .join('\n')

    const transformedChartData = chartRawData.map((item) => {
        const dataPointData = {}
        for (const yKey of chartYKeys) {
            if (item[yKey] !== undefined) {
                dataPointData[yKey] = {
                    primary: { label: yKey, val: Number(item[yKey]) },
                }
            }
        }
        return { name: String(item[chartXKey]), data: dataPointData }
    })
    const chartDataString = JSON.stringify(transformedChartData)

    const chartString = `    <ChartV2
      options={{
        chart: { type: '${chartType}' },
        title: { text: '${chartHeaderSlotString}' },
        xAxis: { title: { text: '${xAxisLabel}' }, categories: ${JSON.stringify(chartRawData.map((d) => String(d[chartXKey])))} },
        yAxis: { title: { text: '${yAxisLabel}' } },
        series: ${JSON.stringify(chartYKeys.map((key) => ({ name: key, data: chartRawData.map((d) => Number(d[key])) })))}
      }}
    />`

    let code = `
<div>
  <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '20px' }}>
    ${title}
  </h2>
  <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '30px' }}>
${kpiCardsString}
  </div>
  <div style={{ marginTop: '20px' }}>
${chartString}
  </div>
</div>`

    if (includeImports) {
        const imports = `import { StatCardV2, ChartV2, StatCardV2Variant, StatCardV2ChangeType } from "${BLEND_LIBRARY_PACKAGE_NAME}";\n\n`
        code = imports + code
    }
    return code.trim()
}

function generateTransactionListWithControls(options, includeImports) {
    if (options.title && typeof options.title !== 'string') {
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.title must be a string for transaction_list_with_controls.'
        )
    }
    if (
        options.columns &&
        !(typeof options.columns === 'string' || Array.isArray(options.columns))
    ) {
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.columns must be an array or a string representing an array.'
        )
    }
    if (
        options.data &&
        !(typeof options.data === 'string' || Array.isArray(options.data))
    ) {
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.data must be an array or a string representing an array.'
        )
    }
    if (
        options.filters &&
        (!Array.isArray(options.filters) ||
            !options.filters.every(
                (f) =>
                    typeof f === 'object' &&
                    f !== null &&
                    typeof f.type === 'string' &&
                    typeof f.label === 'string'
            ))
    ) {
        throw new McpError(
            ErrorCode.InvalidParams,
            "options.filters must be an array of objects with string 'type' and 'label'."
        )
    }
    if (
        options.mainActions &&
        (!Array.isArray(options.mainActions) ||
            !options.mainActions.every(
                (a) =>
                    typeof a === 'object' &&
                    a !== null &&
                    typeof a.component === 'string'
            ))
    ) {
        throw new McpError(
            ErrorCode.InvalidParams,
            "options.mainActions must be an array of objects with string 'component'."
        )
    }
    if (
        options.dataTableIdField &&
        typeof options.dataTableIdField !== 'string'
    ) {
        throw new McpError(
            ErrorCode.InvalidParams,
            'options.dataTableIdField must be a string.'
        )
    }

    const {
        title = 'Transactions',
        columns = '[{ "header": "ID", "field": "id" }, { "header": "Date", "field": "date" }, { "header": "Amount", "field": "amount" }, { "header": "Status", "field": "status" }]',
        data = '[{ "id": "T001", "date": "2023-01-15", "amount": "$250.00", "status": "Completed" }]',
        filters = [
            {
                type: 'TextInput',
                label: 'Search',
                props: { placeholder: 'Search transactions...' },
            },
            {
                type: 'SingleSelect',
                label: 'Status',
                props: {
                    placeholder: 'Any Status',
                    items: '[{ "items": [{value: "all", label: "All"}, {value: "completed", label: "Completed"}, {value: "pending", label: "Pending"}]}]',
                },
            },
        ],
        mainActions = [
            {
                component: 'Button',
                props: {
                    text: 'Export CSV',
                    buttonType: 'ButtonV2Type.SECONDARY',
                },
            },
            {
                component: 'Button',
                props: {
                    text: 'Add Transaction',
                    buttonType: 'ButtonV2Type.PRIMARY',
                },
            },
        ],
        dataTableIdField = 'id',
    } = options

    // Parse columns and ensure each has type: ColumnType.TEXT
    const columnsParsed =
        typeof columns === 'string' && columns.startsWith('[')
            ? JSON.parse(columns)
            : Array.isArray(columns)
              ? columns
              : []
    const columnsValue =
        '[' +
        columnsParsed
            .map(
                (c) =>
                    `{ header: "${c.header}", field: "${c.field}", type: ColumnType.TEXT }`
            )
            .join(', ') +
        ']'
    const dataValue =
        typeof data === 'string' && data.startsWith('[')
            ? data
            : JSON.stringify(data)

    const filterControlsString = filters
        .map((filter) => {
            const filterProps = Object.entries(filter.props || {})
                .map(([key, value]) => `${key}=${formatPropValue(value, '')}`)
                .join(' ')
            const labelProp =
                (filter.type === 'SingleSelectV2' ||
                    filter.type === 'TextInputV2') &&
                filter.label
                    ? `label="${filter.label}"`
                    : ''
            const v2Type =
                filter.type === 'TextInput'
                    ? 'TextInputV2'
                    : filter.type === 'SingleSelect'
                      ? 'SingleSelectV2'
                      : filter.type
            // V2 inputs require value; V2 selects require selected + onSelect
            const requiredProps =
                v2Type === 'TextInputV2'
                    ? 'value="" onChange={() => {}}'
                    : v2Type === 'SingleSelectV2'
                      ? 'selected="" onSelect={() => {}}'
                      : ''
            return `    <${v2Type} ${requiredProps} ${labelProp} ${filterProps} />`
        })
        .join('\n')

    const mainActionsString = mainActions
        .map((action) => {
            const actionProps = Object.entries(action.props || {})
                .map(([key, value]) => `${key}=${formatPropValue(value, '')}`)
                .join(' ')
            const v2Comp =
                action.component === 'Button' ? 'ButtonV2' : action.component
            return `  <${v2Comp} ${actionProps} />`
        })
        .join('\n  ')

    let code = `
<div>
  <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '20px' }}>
    ${title}
  </h2>
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
${filterControlsString}
    </div>
    <div style={{ display: 'flex', gap: '10px' }}>
${mainActionsString}
    </div>
  </div>
  <DataTable columns={${columnsValue}} data={${dataValue}} idField="${dataTableIdField}" />
</div>`

    if (includeImports) {
        const usedComponents = new Set(['DataTable'])
        filters.forEach((f) => {
            usedComponents.add(
                f.type === 'TextInput'
                    ? 'TextInputV2'
                    : f.type === 'SingleSelect'
                      ? 'SingleSelectV2'
                      : f.type
            )
        })
        mainActions.forEach((a) => {
            usedComponents.add(
                a.component === 'Button' ? 'ButtonV2' : a.component
            )
        })
        if (Array.from(usedComponents).some((c) => c === 'ButtonV2')) {
            usedComponents.add('ButtonV2Type')
        }
        usedComponents.add('ColumnType')
        const imports = `import { ${Array.from(usedComponents).sort().join(', ')} } from "${BLEND_LIBRARY_PACKAGE_NAME}";\n\n`
        code = imports + code
    }
    return code.trim()
}

// ---------------------------------------------------------------------------
// New scaffold generators
// ---------------------------------------------------------------------------

function generateInteractiveModalWithForm(options, includeImports) {
    const {
        title = 'Modal Title',
        subtitle = '',
        fields = [
            {
                label: 'Name',
                type: 'text',
                name: 'name',
                required: true,
                placeholder: 'Enter name',
            },
        ],
        primaryButtonText = 'Submit',
        secondaryButtonText = 'Cancel',
    } = options || {}

    const usedComponents = new Set(['ModalV2'])

    const fieldsString = fields
        .map((field) => {
            const placeholder = field.placeholder
                ? `placeholder="${field.placeholder}"`
                : ''
            const label = field.label ? `label="${field.label}"` : ''
            const required = field.required ? `required` : ''

            if (field.type === 'select') {
                usedComponents.add('SingleSelectV2')
                return `        <SingleSelectV2
          selected=""
          onSelect={() => {}}
          ${label}
          ${required}
          ${placeholder}
          name="${field.name || field.label?.toLowerCase().replace(/\s+/g, '_') || 'field'}"
        />`
            } else if (field.type === 'checkbox') {
                usedComponents.add('CheckboxV2')
                return `        <CheckboxV2
          label="${field.label || ''}"
          ${required}
          name="${field.name || field.label?.toLowerCase().replace(/\s+/g, '_') || 'field'}"
        />`
            } else {
                usedComponents.add('TextInputV2')
                return `        <TextInputV2
          value=""
          onChange={() => {}}
          ${label}
          ${required}
          ${placeholder}
          name="${field.name || field.label?.toLowerCase().replace(/\s+/g, '_') || 'field'}"
        />`
            }
        })
        .join('\n')

    let code = `
<ModalV2
  isOpen={true}
  onClose={() => {}}
  title="${title}"
  ${subtitle ? `subtitle="${subtitle}"` : ''}
  primaryAction={{
    text: "${primaryButtonText}",
    onClick: () => {},
  }}
  secondaryAction={{
    text: "${secondaryButtonText}",
    onClick: () => {},
  }}
>
  <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
${fieldsString}
  </form>
</ModalV2>`

    if (includeImports) {
        const imports = `import { ${Array.from(usedComponents).sort().join(', ')} } from "${BLEND_LIBRARY_PACKAGE_NAME}";\n\n`
        code = imports + code
    }
    return code.trim()
}

function generateSettingsForm(options, includeImports) {
    const {
        title = 'Settings',
        sections = [
            {
                title: 'General',
                fields: [
                    {
                        label: 'Display Name',
                        type: 'text',
                        name: 'displayName',
                        description: 'Your public name',
                        required: false,
                    },
                ],
            },
        ],
    } = options || {}

    const usedComponents = new Set(['CardV2', 'ButtonV2', 'ButtonV2Type'])

    const sectionsString = sections
        .map((section) => {
            const fieldsString = (section.fields || [])
                .map((field) => {
                    const placeholder = field.placeholder
                        ? `placeholder="${field.placeholder}"`
                        : ''
                    const label = field.label ? `label="${field.label}"` : ''
                    const required = field.required ? `required` : ''
                    const description = field.description
                        ? `\n        <span style={{ fontSize: '12px', color: '#888' }}>${field.description}</span>`
                        : ''

                    let fieldJsx = ''
                    if (field.type === 'select') {
                        usedComponents.add('SingleSelectV2')
                        fieldJsx = `        <SingleSelectV2
          selected=""
          onSelect={() => {}}
          ${label}
          ${required}
          ${placeholder}
          name="${field.name || field.label?.toLowerCase().replace(/\s+/g, '_') || 'field'}"
        />`
                    } else if (field.type === 'checkbox') {
                        usedComponents.add('CheckboxV2')
                        fieldJsx = `        <CheckboxV2
          label="${field.label || ''}"
          ${required}
          name="${field.name || field.label?.toLowerCase().replace(/\s+/g, '_') || 'field'}"
        />`
                    } else if (field.type === 'toggle') {
                        usedComponents.add('SwitchV2')
                        fieldJsx = `        <SwitchV2
          label="${field.label || ''}"
          name="${field.name || field.label?.toLowerCase().replace(/\s+/g, '_') || 'field'}"
        />`
                    } else {
                        usedComponents.add('TextInputV2')
                        fieldJsx = `        <TextInputV2
          value=""
          onChange={() => {}}
          ${label}
          ${required}
          ${placeholder}
          name="${field.name || field.label?.toLowerCase().replace(/\s+/g, '_') || 'field'}"
        />`
                    }

                    return `      <div style={{ marginBottom: '16px' }}>
${fieldJsx}${description}
      </div>`
                })
                .join('\n')

            return `    <div style={{ marginBottom: '24px' }}>
      <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
        ${section.title}
      </h3>
${fieldsString}
    </div>`
        })
        .join('\n')

    let code = `
<CardV2
  title="${title}"
  padding={CardV2Padding.COMFORTABLE}
>
  <form>
${sectionsString}
    <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
      <ButtonV2
        text="Save Changes"
        buttonType={ButtonV2Type.PRIMARY}
        onClick={() => {}}
      />
    </div>
  </form>
</CardV2>`

    if (includeImports) {
        usedComponents.add('CardV2Padding')
        const imports = `import { ${Array.from(usedComponents).sort().join(', ')} } from "${BLEND_LIBRARY_PACKAGE_NAME}";\n\n`
        code = imports + code
    }
    return code.trim()
}

function generateDataTableWithFilters(options, includeImports) {
    const {
        title = 'Data',
        columns = '[{ "header": "ID", "field": "id" }, { "header": "Name", "field": "name" }]',
        data = '[]',
        filters = [
            {
                type: 'TextInput',
                label: 'Search',
                props: { placeholder: 'Search...' },
            },
        ],
        actions = [
            {
                component: 'Button',
                props: { text: 'Add New', buttonType: 'ButtonV2Type.PRIMARY' },
            },
        ],
        idField = 'id',
    } = options || {}

    const usedComponents = new Set([
        'DataTable',
        'ButtonV2',
        'ButtonV2Type',
        'ColumnType',
    ])

    // Parse columns and ensure each has type: ColumnType.TEXT
    const columnsParsed =
        typeof columns === 'string' && columns.startsWith('[')
            ? JSON.parse(columns)
            : Array.isArray(columns)
              ? columns
              : []
    const columnsValue =
        '[' +
        columnsParsed
            .map(
                (c) =>
                    `{ header: "${c.header}", field: "${c.field}", type: ColumnType.TEXT }`
            )
            .join(', ') +
        ']'
    const dataValue =
        typeof data === 'string' && data.startsWith('[')
            ? data
            : JSON.stringify(data)

    const filtersString = (filters || [])
        .map((filter) => {
            const filterProps = Object.entries(filter.props || {})
                .map(([key, value]) => `${key}=${formatPropValue(value, '')}`)
                .join(' ')
            const labelProp =
                (filter.type === 'SingleSelectV2' ||
                    filter.type === 'TextInputV2') &&
                filter.label
                    ? `label="${filter.label}"`
                    : ''

            if (filter.type === 'SingleSelect')
                usedComponents.add('SingleSelectV2')
            if (filter.type === 'TextInput') usedComponents.add('TextInputV2')

            const v2Type =
                filter.type === 'TextInput'
                    ? 'TextInputV2'
                    : filter.type === 'SingleSelect'
                      ? 'SingleSelectV2'
                      : filter.type
            // V2 inputs require value; V2 selects require selected + onSelect
            const requiredProps =
                v2Type === 'TextInputV2'
                    ? 'value="" onChange={() => {}}'
                    : v2Type === 'SingleSelectV2'
                      ? 'selected="" onSelect={() => {}}'
                      : ''

            return `      <${v2Type} ${requiredProps} ${labelProp} ${filterProps} />`
        })
        .join('\n')

    const actionsString = (actions || [])
        .map((action) => {
            const actionProps = Object.entries(action.props || {})
                .map(([key, value]) => `${key}=${formatPropValue(value, '')}`)
                .join(' ')
            const v2Comp =
                action.component === 'Button' ? 'ButtonV2' : action.component
            usedComponents.add(v2Comp)
            return `      <${v2Comp} ${actionProps} />`
        })
        .join('\n')

    let code = `
<div>
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
    <h2 style={{ fontSize: '24px', fontWeight: 600 }}>${title}</h2>
    <div style={{ display: 'flex', gap: '10px' }}>
${actionsString}
    </div>
  </div>
  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
${filtersString}
  </div>
  <DataTable
    columns={${columnsValue}}
    data={${dataValue}}
    idField="${idField}"
  />
</div>`

    if (includeImports) {
        const imports = `import { ${Array.from(usedComponents).sort().join(', ')} } from "${BLEND_LIBRARY_PACKAGE_NAME}";\n\n`
        code = imports + code
    }
    return code.trim()
}

// ---------------------------------------------------------------------------
// MCP Server
// ---------------------------------------------------------------------------

const server = new Server(
    { name: 'blend-design-system', version: SERVER_VERSION },
    { capabilities: { tools: {} } }
)

// ---------------------------------------------------------------------------
// Tool registration
// ---------------------------------------------------------------------------

const childComponentSchema = {
    type: 'object',
    properties: {
        componentName: { type: 'string' },
        props: { type: 'object', additionalProperties: true },
        children: { type: ['string', 'array'], items: { type: 'object' } },
    },
    required: ['componentName', 'props'],
}

server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'list_blend_components',
                description:
                    'Lists all available Blend design system components. Optionally filter by category (action, input, data-display, feedback, navigation, overlay) or generation (v1, v2). V2 components support dark mode and are the current generation; V1 components with a V2 successor are marked deprecated.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        category: {
                            type: 'string',
                            description: 'Optional category filter.',
                            enum: [
                                'action',
                                'input',
                                'data-display',
                                'feedback',
                                'navigation',
                                'overlay',
                            ],
                        },
                        generation: {
                            type: 'string',
                            description:
                                'Optional generation filter: "v2" for current-generation components, "v1" for legacy.',
                            enum: ['v1', 'v2'],
                        },
                    },
                    required: [],
                },
            },
            {
                name: 'search_components',
                description:
                    "Search for Blend components by keyword, use-case, or feature description. Use this when you don't know the exact component name.",
                inputSchema: {
                    type: 'object',
                    properties: {
                        query: {
                            type: 'string',
                            description:
                                'Search query — keywords, use-case, or feature description.',
                        },
                    },
                    required: ['query'],
                },
            },
            {
                name: 'get_blend_component_props',
                description:
                    'Get full prop documentation for a specific Blend component including types, defaults, required flags, and usage guidance.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description:
                                'The name of the Blend component (e.g., Button, Modal).',
                        },
                    },
                    required: ['componentName'],
                },
            },
            {
                name: 'get_component_variants',
                description:
                    'Get all enum variants and their valid values for a Blend component. Use this before generating code to know valid enum values.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description: 'The name of the Blend component.',
                        },
                    },
                    required: ['componentName'],
                },
            },
            {
                name: 'get_component_composition',
                description:
                    'Get composition patterns for compound components that require sub-components (e.g., Accordion+AccordionItem, RadioGroup+Radio).',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description: 'The name of the Blend component.',
                        },
                    },
                    required: ['componentName'],
                },
            },
            {
                name: 'generate_blend_component',
                description:
                    'Generate React JSX code for a Blend component with specified props. Includes correct import statements with enum types.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description:
                                'The name of the Blend component (e.g., Button, Alert).',
                        },
                        props: {
                            type: 'object',
                            description:
                                'An object of key-value pairs for component props.',
                            additionalProperties: true,
                        },
                        children: {
                            oneOf: [
                                { type: 'string' },
                                { type: 'array', items: childComponentSchema },
                            ],
                            description:
                                'String content or an array of child component generation requests.',
                        },
                        includeImports: {
                            type: 'boolean',
                            description:
                                'Whether to include import statements. Defaults to true.',
                            default: true,
                        },
                    },
                    required: ['componentName', 'props'],
                },
            },
            {
                name: 'scaffold_blend_section',
                description:
                    'Generate complete React section patterns using multiple Blend components (KPI dashboards, data tables, forms, modals).',
                inputSchema: {
                    type: 'object',
                    properties: {
                        sectionType: {
                            type: 'string',
                            description:
                                'The type of section pattern to generate.',
                            enum: [
                                'fintech_kpi_summary_with_chart',
                                'transaction_list_with_controls',
                                'interactive_modal_with_form',
                                'settings_form',
                                'data_table_with_filters',
                            ],
                        },
                        options: {
                            type: 'object',
                            description:
                                'Configuration options for the chosen section type.',
                            additionalProperties: true,
                        },
                        includeImports: {
                            type: 'boolean',
                            description:
                                'Whether to include import statements. Defaults to true.',
                            default: true,
                        },
                    },
                    required: ['sectionType', 'options'],
                },
            },
            {
                name: 'validate_component_usage',
                description:
                    'Validate component props before generating code. Returns errors for unknown props, invalid enum values, and missing required props.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description:
                                'The name of the Blend component to validate against.',
                        },
                        props: {
                            type: 'object',
                            description: 'The props object to validate.',
                            additionalProperties: true,
                        },
                    },
                    required: ['componentName', 'props'],
                },
            },
            {
                name: 'get_theme_tokens',
                description:
                    'Get Blend design token values for customizing ThemeProvider. Categories: colors, spacing, borders, shadows, typography.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        category: {
                            type: 'string',
                            description:
                                'Token category to retrieve. Omit for an overview of all categories.',
                            enum: [
                                'colors',
                                'spacing',
                                'borders',
                                'shadows',
                                'typography',
                            ],
                        },
                    },
                    required: [],
                },
            },
            {
                name: 'generate_component_documentation',
                description:
                    'Generate comprehensive Markdown documentation for a Blend component including props table, enum values, and usage examples.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description:
                                'The name of the Blend component (e.g., Button, Alert).',
                        },
                    },
                    required: ['componentName'],
                },
            },
            {
                name: 'get_server_info',
                description:
                    'Get MCP server status, manifest metadata, and component inventory.',
                inputSchema: {
                    type: 'object',
                    properties: {},
                    required: [],
                },
            },
            {
                name: 'get_component_migration',
                description:
                    'Get a detailed V1→V2 migration guide for a deprecated component: prop mappings (kept/removed/added), summary, and before/after examples. Use this when migrating from a V1 component to its V2 successor.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description:
                                'The V1 component name to migrate away from (e.g., Button, Modal, TextInput).',
                        },
                    },
                    required: ['componentName'],
                },
            },
            {
                name: 'get_theming_guide',
                description:
                    'Get the Blend theming guide: ThemeProvider usage, component token slots, dark mode support per component, and how to override tokens. Optionally focus on a specific component.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        componentName: {
                            type: 'string',
                            description:
                                'Optional component name to get specific token slot info for.',
                        },
                    },
                    required: [],
                },
            },
        ],
    }
})

// ---------------------------------------------------------------------------
// Tool handlers
// ---------------------------------------------------------------------------

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name

    try {
        switch (toolName) {
            // ----------------------------------------------------------------
            // Tool 1: list_blend_components
            // ----------------------------------------------------------------
            case 'list_blend_components': {
                const { category, generation } = request.params.arguments || {}
                let components = Object.values(manifest.components || {})

                if (category) {
                    components = components.filter(
                        (c) => c.category === category
                    )
                }
                if (generation) {
                    components = components.filter(
                        (c) => c.generation === generation
                    )
                }

                // Sort: V2 first (current gen), then V1 non-deprecated, then deprecated
                components.sort((a, b) => {
                    if (a.generation !== b.generation)
                        return a.generation === 'v2' ? -1 : 1
                    if (a.deprecated !== b.deprecated)
                        return a.deprecated ? 1 : -1
                    return (a.componentName || '').localeCompare(
                        b.componentName || ''
                    )
                })

                const result = {
                    components: components.map((c) => ({
                        name: c.componentName,
                        category: c.category,
                        generation: c.generation,
                        deprecated: c.deprecated || false,
                        successor: c.successor || null,
                        darkModeCapable: c.darkModeCapable || false,
                        description: c.componentDescription,
                        isCompound: c.isCompound,
                        subComponents: c.subComponents,
                    })),
                    count: components.length,
                }

                return {
                    content: [
                        { type: 'text', text: JSON.stringify(result, null, 2) },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 2: search_components
            // ----------------------------------------------------------------
            case 'search_components': {
                const { query } = request.params.arguments || {}
                if (!query) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing query argument.'
                    )
                }

                const queryWords = query
                    .toLowerCase()
                    .split(/\s+/)
                    .filter(Boolean)
                const scored = []

                for (const component of Object.values(
                    manifest.components || {}
                )) {
                    const nameLower = (
                        component.componentName || ''
                    ).toLowerCase()
                    const descLower = (
                        component.componentDescription || ''
                    ).toLowerCase()
                    const features = component.features || []
                    const catLower = (component.category || '').toLowerCase()

                    let score = 0
                    const reasons = []

                    for (const word of queryWords) {
                        if (nameLower.includes(word)) {
                            score += 10
                            reasons.push(`name matches '${word}'`)
                        }
                        if (descLower.includes(word)) {
                            score += 5
                            reasons.push(`description mentions '${word}'`)
                        }
                        for (const feature of features) {
                            if (
                                typeof feature === 'string' &&
                                feature.toLowerCase().includes(word)
                            ) {
                                score += 3
                                reasons.push(`feature mentions '${word}'`)
                                break
                            }
                        }
                        if (catLower.includes(word)) {
                            score += 2
                            reasons.push(`category matches '${word}'`)
                        }
                    }

                    // Boost V2 components (current generation)
                    if (component.generation === 'v2') {
                        score += 1
                    }

                    if (score > 0) {
                        scored.push({
                            name: component.componentName,
                            category: component.category,
                            generation: component.generation,
                            deprecated: component.deprecated || false,
                            successor: component.successor || null,
                            description: component.componentDescription,
                            relevanceReason: [...new Set(reasons)].join('; '),
                            score,
                        })
                    }
                }

                scored.sort((a, b) => b.score - a.score)

                const matches = scored.map(({ score: _score, ...rest }) => rest)

                const result =
                    matches.length > 0
                        ? { matches, query }
                        : {
                              matches: [],
                              query,
                              suggestion:
                                  "No components matched your query. Use 'list_blend_components' to browse all available components.",
                          }

                return {
                    content: [
                        { type: 'text', text: JSON.stringify(result, null, 2) },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 3: get_blend_component_props
            // ----------------------------------------------------------------
            case 'get_blend_component_props': {
                const { componentName } = request.params.arguments || {}
                if (!componentName) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing componentName argument.'
                    )
                }

                const component = findComponent(manifest, componentName)
                if (!component) {
                    const available = Object.keys(manifest.components || {})
                        .slice(0, 10)
                        .join(', ')
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        `Component '${componentName}' not found. Available components: ${available}. Use list_blend_components to see all.`
                    )
                }

                // Build response with deprecation context
                const response = { ...component }
                if (component.deprecated && component.successor) {
                    response.deprecationNotice = `${component.componentName} is deprecated. Use ${component.successor} instead. Call get_component_migration for a detailed migration guide.`
                }

                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(response, null, 2),
                        },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 4: get_component_variants
            // ----------------------------------------------------------------
            case 'get_component_variants': {
                const { componentName } = request.params.arguments || {}
                if (!componentName) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing componentName argument.'
                    )
                }

                const component = findComponent(manifest, componentName)
                if (!component) {
                    const available = Object.keys(manifest.components || {})
                        .slice(0, 10)
                        .join(', ')
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        `Component '${componentName}' not found. Available components: ${available}. Use list_blend_components to see all.`
                    )
                }

                const enums = component.enums || {}
                const hasEnums = Object.keys(enums).length > 0

                const result = hasEnums
                    ? { componentName: component.componentName, enums }
                    : {
                          componentName: component.componentName,
                          enums: {},
                          message:
                              'This component has no enum variants. All props accept plain values.',
                      }

                return {
                    content: [
                        { type: 'text', text: JSON.stringify(result, null, 2) },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 5: get_component_composition
            // ----------------------------------------------------------------
            case 'get_component_composition': {
                const { componentName } = request.params.arguments || {}
                if (!componentName) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing componentName argument.'
                    )
                }

                const component = findComponent(manifest, componentName)
                if (!component) {
                    const available = Object.keys(manifest.components || {})
                        .slice(0, 10)
                        .join(', ')
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        `Component '${componentName}' not found. Available components: ${available}. Use list_blend_components to see all.`
                    )
                }

                if (!component.isCompound) {
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify(
                                    {
                                        componentName: component.componentName,
                                        isCompound: false,
                                        message:
                                            'This is a standalone component, no sub-components needed.',
                                    },
                                    null,
                                    2
                                ),
                            },
                        ],
                    }
                }

                // Build sub-component props map — prefer manifest's
                // subComponentProps (auto-extracted by the generator), then
                // fall back to looking up each sub as a top-level entry
                const subComponentProps = {}
                for (const subName of component.subComponents || []) {
                    // Check manifest's subComponentProps first
                    if (component.subComponentProps?.[subName]) {
                        subComponentProps[subName] =
                            component.subComponentProps[subName]
                        continue
                    }
                    // Static sub-components (e.g. "CardV2.Header") — check
                    // parent's subComponentProps with the dotted key
                    if (subName.includes('.')) {
                        const dotted = subName
                        if (component.subComponentProps?.[dotted]) {
                            subComponentProps[subName] =
                                component.subComponentProps[dotted]
                        }
                        continue
                    }
                    // Fall back to top-level lookup
                    const subComponent = findComponent(manifest, subName)
                    if (subComponent && Array.isArray(subComponent.props)) {
                        subComponentProps[subName] = subComponent.props
                    }
                }

                const result = {
                    componentName: component.componentName,
                    isCompound: true,
                    subComponents: component.subComponents,
                    compositionPattern: component.compositionPattern,
                    subComponentProps,
                }

                return {
                    content: [
                        { type: 'text', text: JSON.stringify(result, null, 2) },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 6: generate_blend_component
            // ----------------------------------------------------------------
            case 'generate_blend_component': {
                const {
                    componentName,
                    props: componentProps,
                    children,
                    includeImports = true,
                } = request.params.arguments || {}

                if (!componentName || typeof componentName !== 'string') {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing or invalid componentName argument.'
                    )
                }
                if (!componentProps || typeof componentProps !== 'object') {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing or invalid props argument.'
                    )
                }

                let componentCode = _generateSingleComponentJSX(
                    componentName,
                    componentProps,
                    children
                )

                if (includeImports) {
                    const allComponentNames = new Set([componentName])

                    // Collect component names from children recursively
                    function collectComponentNames(childInput) {
                        if (Array.isArray(childInput)) {
                            childInput.forEach((child) => {
                                allComponentNames.add(child.componentName)
                                collectComponentNames(child.children)
                            })
                        }
                    }
                    collectComponentNames(children)

                    // Build a set of known enum names for all involved components
                    const knownEnumNames = new Set()
                    for (const cName of allComponentNames) {
                        const comp = findComponent(manifest, cName)
                        if (comp?.imports?.enums) {
                            comp.imports.enums.forEach((e) =>
                                knownEnumNames.add(e)
                            )
                        }
                    }

                    // Scan the generated JSX for actual enum usage (EnumName.MEMBER)
                    const enumUsageRegex =
                        /\b([A-Z][A-Za-z0-9]*)\.([A-Z_][A-Z0-9_]*)\b/g
                    const usedEnumNames = new Set()
                    let match
                    while (
                        (match = enumUsageRegex.exec(componentCode)) !== null
                    ) {
                        const enumName = match[1]
                        if (knownEnumNames.has(enumName)) {
                            usedEnumNames.add(enumName)
                        }
                    }

                    // Validate props against manifest — warn on unknown props
                    const warnings = []
                    const mainComp = findComponent(manifest, componentName)
                    if (mainComp?.props) {
                        const validPropNames = new Set(
                            mainComp.props.map((p) => p.propName)
                        )
                        for (const propName of Object.keys(
                            componentProps || {}
                        )) {
                            if (!validPropNames.has(propName)) {
                                const suggestion =
                                    mainComp.props
                                        .map((p) => p.propName)
                                        .filter(
                                            (n) =>
                                                n.toLowerCase() ===
                                                propName.toLowerCase()
                                        )[0] ||
                                    mainComp.props
                                        .map((p) => p.propName)
                                        .find(
                                            (n) =>
                                                n
                                                    .toLowerCase()
                                                    .includes(
                                                        propName.toLowerCase()
                                                    ) ||
                                                propName
                                                    .toLowerCase()
                                                    .includes(n.toLowerCase())
                                        )
                                warnings.push(
                                    `Unknown prop "${propName}" on ${componentName}` +
                                        (suggestion
                                            ? ` — did you mean "${suggestion}"?`
                                            : ` — valid props: ${[...validPropNames].join(', ')}`)
                                )
                            }
                        }
                    }

                    // Check if manifest has the component; if not, add a warning comment
                    let warningComment = ''
                    if (!mainComp) {
                        warningComment = `// Note: ${componentName} not found in manifest, imports may be incomplete\n`
                    } else if (mainComp.deprecated && mainComp.successor) {
                        warningComment = `// Note: ${componentName} is deprecated — consider using ${mainComp.successor} instead\n`
                    }
                    if (warnings.length > 0) {
                        warningComment +=
                            '// Warnings:\n' +
                            warnings.map((w) => `//   ${w}`).join('\n') +
                            '\n'
                    }

                    // Only import component names that exist in the manifest —
                    // HTML elements (div, span) and unknown names stay out of
                    // the library import statement
                    const importableComponentNames = Array.from(
                        allComponentNames
                    ).filter((cName) => Boolean(findComponent(manifest, cName)))

                    const allImports = [
                        ...importableComponentNames.sort(),
                        ...Array.from(usedEnumNames).sort(),
                    ]

                    if (allImports.length > 0) {
                        componentCode = `${warningComment}import { ${allImports.join(', ')} } from "${BLEND_LIBRARY_PACKAGE_NAME}";\n\n${componentCode}`
                    } else {
                        componentCode = `${warningComment}${componentCode}`
                    }
                }

                return { content: [{ type: 'text', text: componentCode }] }
            }

            // ----------------------------------------------------------------
            // Tool 7: scaffold_blend_section
            // ----------------------------------------------------------------
            case 'scaffold_blend_section': {
                const {
                    sectionType,
                    options,
                    includeImports = true,
                } = request.params.arguments || {}

                if (!sectionType) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing sectionType argument.'
                    )
                }
                if (options && typeof options !== 'object') {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'options parameter must be an object.'
                    )
                }

                let scaffoldedCode = ''

                switch (sectionType) {
                    case 'fintech_kpi_summary_with_chart':
                        scaffoldedCode = generateFintechKpiSummaryWithChart(
                            options || {},
                            includeImports
                        )
                        break
                    case 'transaction_list_with_controls':
                        scaffoldedCode = generateTransactionListWithControls(
                            options || {},
                            includeImports
                        )
                        break
                    case 'interactive_modal_with_form':
                        scaffoldedCode = generateInteractiveModalWithForm(
                            options || {},
                            includeImports
                        )
                        break
                    case 'settings_form':
                        scaffoldedCode = generateSettingsForm(
                            options || {},
                            includeImports
                        )
                        break
                    case 'data_table_with_filters':
                        scaffoldedCode = generateDataTableWithFilters(
                            options || {},
                            includeImports
                        )
                        break
                    default:
                        throw new McpError(
                            ErrorCode.InvalidParams,
                            `Unknown sectionType: '${sectionType}'. Valid types: fintech_kpi_summary_with_chart, transaction_list_with_controls, interactive_modal_with_form, settings_form, data_table_with_filters`
                        )
                }

                return { content: [{ type: 'text', text: scaffoldedCode }] }
            }

            // ----------------------------------------------------------------
            // Tool 8: validate_component_usage
            // ----------------------------------------------------------------
            case 'validate_component_usage': {
                const { componentName, props } = request.params.arguments || {}

                if (!componentName) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing componentName argument.'
                    )
                }
                if (!props || typeof props !== 'object') {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing or invalid props argument. Must be an object.'
                    )
                }

                const result = validateComponentUsage(
                    manifest,
                    componentName,
                    props
                )
                return {
                    content: [
                        { type: 'text', text: JSON.stringify(result, null, 2) },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 9: get_theme_tokens
            // ----------------------------------------------------------------
            case 'get_theme_tokens': {
                const { category } = request.params.arguments || {}
                const tokens = manifest.tokens || {}

                if (category) {
                    const categoryTokens = tokens[category]
                    if (categoryTokens === undefined) {
                        const available = Object.keys(tokens).join(', ')
                        throw new McpError(
                            ErrorCode.InvalidParams,
                            `Token category '${category}' not found. Available categories: ${available}`
                        )
                    }
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify(
                                    { category, tokens: categoryTokens },
                                    null,
                                    2
                                ),
                            },
                        ],
                    }
                }

                // Return overview — just keys of each category
                const overview = {
                    available_categories: Object.keys(tokens),
                    hint: 'Provide a category to get full token values',
                    summary: Object.fromEntries(
                        Object.entries(tokens).map(([cat, vals]) => [
                            cat,
                            typeof vals === 'object' && vals !== null
                                ? `${Object.keys(vals).length} tokens`
                                : typeof vals,
                        ])
                    ),
                }

                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(overview, null, 2),
                        },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 10: generate_component_documentation
            // ----------------------------------------------------------------
            case 'generate_component_documentation': {
                const { componentName } = request.params.arguments || {}
                if (!componentName) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing componentName argument.'
                    )
                }

                const component = findComponent(manifest, componentName)
                if (!component) {
                    const available = Object.keys(manifest.components || {})
                        .slice(0, 10)
                        .join(', ')
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        `Component '${componentName}' not found. Available components: ${available}. Use list_blend_components to see all.`
                    )
                }

                let md = `# ${component.componentName}\n\n`

                // Generation & deprecation banner
                if (component.deprecated && component.successor) {
                    md += `> **Deprecated:** Use \`${component.successor}\` instead. Call \`get_component_migration\` for a migration guide.\n\n`
                }
                md += `**Generation:** ${component.generation || 'v1'}  \n`
                md += `**Dark mode:** ${component.darkModeCapable ? 'Yes' : 'No'}  \n`
                if (component.successor) {
                    md += `**Successor:** \`${component.successor}\`\n`
                }
                md += '\n'

                // Description
                md += `## Description\n\n${component.componentDescription || 'No description available.'}\n\n`

                // Features
                if (component.features && component.features.length > 0) {
                    md += `## Features\n\n`
                    component.features.forEach((feature) => {
                        md += `- ${feature}\n`
                    })
                    md += '\n'
                }

                // Composition (if compound)
                if (component.isCompound) {
                    md += `## Composition\n\n`
                    md += `This is a compound component. It requires the following sub-components:\n\n`
                    ;(component.subComponents || []).forEach((sub) => {
                        md += `- \`${sub}\`\n`
                    })
                    if (component.compositionPattern) {
                        md += `\n**Pattern:**\n\`\`\`tsx\n${component.compositionPattern}\n\`\`\`\n`
                    }
                    md += '\n'
                }

                // Props grouped by category
                if (
                    Array.isArray(component.props) &&
                    component.props.length > 0
                ) {
                    md += `## Props\n\n`
                    const grouped = groupPropsByCategory(component.props)

                    Object.entries(grouped).forEach(([category, props]) => {
                        md += `### ${category}\n\n`
                        md += `| Prop | Type | Required | Default | Description |\n`
                        md += `|------|------|----------|---------|-------------|\n`
                        props.forEach((prop) => {
                            const propName = escapeMdTableCell(
                                prop.propName || prop.name || ''
                            )
                            const propType = escapeMdTableCell(
                                prop.propType || prop.type || ''
                            )
                            const required = prop.required ? 'Yes' : 'No'
                            const defaultVal = escapeMdTableCell(
                                prop.propDefault ?? prop.defaultValue ?? '—'
                            )
                            const desc = escapeMdTableCell(
                                prop.propDescription || prop.description || ''
                            )
                            md += `| \`${propName}\` | \`${propType}\` | ${required} | \`${defaultVal}\` | ${desc} |\n`
                        })
                        md += '\n'
                    })
                }

                // Enum Values
                const enums = component.enums || {}
                if (Object.keys(enums).length > 0) {
                    md += `## Enum Values\n\n`
                    Object.entries(enums).forEach(([enumName, members]) => {
                        md += `### ${enumName}\n\n`
                        md += `| Value | Description |\n`
                        md += `|-------|-------------|\n`
                        Object.entries(members).forEach(
                            ([memberKey, memberVal]) => {
                                const desc =
                                    typeof memberVal === 'object'
                                        ? memberVal.description || ''
                                        : ''
                                md += `| \`${enumName}.${memberKey}\` | ${desc} |\n`
                            }
                        )
                        md += '\n'
                    })
                }

                // Usage Examples
                if (
                    component.usageExamples &&
                    component.usageExamples.length > 0
                ) {
                    md += `## Usage Examples\n\n`
                    component.usageExamples.forEach((example) => {
                        md += `### ${example.title || 'Example'}\n\n`
                        if (example.description) {
                            md += `${example.description}\n\n`
                        }
                        md += '```tsx\n'
                        md += `${example.code}\n`
                        md += '```\n\n'
                    })
                }

                return { content: [{ type: 'text', text: md.trim() }] }
            }

            // ----------------------------------------------------------------
            // Tool 11: get_server_info
            // ----------------------------------------------------------------
            case 'get_server_info': {
                const components = Object.values(manifest.components || {})
                const categoryCounts = {}
                const generationCounts = { v1: 0, v2: 0 }
                for (const comp of components) {
                    const cat = comp.category || 'uncategorized'
                    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1
                    if (comp.generation === 'v2') generationCounts.v2++
                    else generationCounts.v1++
                }

                const result = {
                    serverVersion: SERVER_VERSION,
                    sdkVersion: SDK_VERSION,
                    mcpPackage: 'blend-ui-mcp',
                    blendPackage: BLEND_LIBRARY_PACKAGE_NAME,
                    blendPackageVersion: manifest.blendPackageVersion || null,
                    manifestVersion: manifest.version || null,
                    manifestGeneratedAt: null,
                    componentCount: components.length,
                    generationBreakdown: generationCounts,
                    deprecatedCount: components.filter((c) => c.deprecated)
                        .length,
                    migrationCount: Object.keys(manifest.migrations || {})
                        .length,
                    aliasCount: Object.keys(manifest.aliases || {}).length,
                    tokenSlotCount: (
                        manifest.theming?.componentTokenSlots || []
                    ).length,
                    toolCount: 13,
                    categories: categoryCounts,
                }

                return {
                    content: [
                        { type: 'text', text: JSON.stringify(result, null, 2) },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 12: get_component_migration
            // ----------------------------------------------------------------
            case 'get_component_migration': {
                const { componentName } = request.params.arguments || {}
                if (!componentName) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        'Missing componentName argument.'
                    )
                }

                const component = findComponent(manifest, componentName)
                if (!component) {
                    throw new McpError(
                        ErrorCode.InvalidParams,
                        `Component '${componentName}' not found. Use list_blend_components to see all available components.`
                    )
                }

                if (!component.successor) {
                    const result = {
                        componentName: component.componentName,
                        migrationAvailable: false,
                        message: `${component.componentName} is not deprecated and has no V2 successor. It is a ${component.generation || 'v1'} component.`,
                    }
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify(result, null, 2),
                            },
                        ],
                    }
                }

                const migrations = manifest.migrations || {}
                const key = findComponentKey(manifest, componentName)
                const migration = migrations[key] || migrations[componentName]

                if (!migration) {
                    const result = {
                        componentName: component.componentName,
                        successor: component.successor,
                        migrationAvailable: false,
                        message: `${component.componentName} is deprecated in favor of ${component.successor}, but no detailed migration guide is available. Use get_blend_component_props to compare prop lists.`,
                    }
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify(result, null, 2),
                            },
                        ],
                    }
                }

                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(migration, null, 2),
                        },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Tool 13: get_theming_guide
            // ----------------------------------------------------------------
            case 'get_theming_guide': {
                const { componentName } = request.params.arguments || {}
                const theming = manifest.theming || {}

                if (componentName) {
                    // Component-specific theming info
                    const component = findComponent(manifest, componentName)
                    if (!component) {
                        throw new McpError(
                            ErrorCode.InvalidParams,
                            `Component '${componentName}' not found.`
                        )
                    }

                    // Find the token slot for this component
                    const slotToComponent = theming.slotToComponent || {}
                    const matchingSlots = Object.entries(slotToComponent)
                        .filter(([, comp]) => comp === component.componentName)
                        .map(([slot]) => slot)

                    const v2FactorySlots = theming.v2TokenFactorySlots || []
                    const isBrandResolvable = matchingSlots.some((s) =>
                        v2FactorySlots.includes(s)
                    )

                    const result = {
                        componentName: component.componentName,
                        generation: component.generation,
                        darkModeCapable: component.darkModeCapable,
                        tokenSlots: matchingSlots,
                        brandResolvable: isBrandResolvable,
                        themingInstructions:
                            component.generation === 'v2'
                                ? `Override tokens via ThemeProvider's componentTokens prop using the slot name(s) above. Values are deep-merged with the active theme defaults.`
                                : component.darkModeCapable
                                  ? `This V1 component supports dark mode via themed token dispatch. Override via ThemeProvider's componentTokens prop.`
                                  : `This V1 component is light-only and does not support dark mode. Consider migrating to the V2 successor if available.`,
                    }

                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify(result, null, 2),
                            },
                        ],
                    }
                }

                // Full theming guide
                const result = {
                    description: theming.description,
                    themes: theming.themes,
                    themeProvider: theming.themeProvider,
                    breakpoints: theming.breakpoints,
                    tokenSlotCount: (theming.componentTokenSlots || []).length,
                    v2FactorySlotCount: (theming.v2TokenFactorySlots || [])
                        .length,
                    slotToComponent: theming.slotToComponent,
                    v2SlotSetNote: theming.v2SlotSetNote,
                    darkModeComponents: Object.values(manifest.components || {})
                        .filter((c) => c.darkModeCapable)
                        .map((c) => c.componentName)
                        .sort(),
                }

                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(result, null, 2),
                        },
                    ],
                }
            }

            // ----------------------------------------------------------------
            // Unknown tool
            // ----------------------------------------------------------------
            default:
                throw new McpError(
                    ErrorCode.MethodNotFound,
                    `Unknown tool: ${toolName}`
                )
        }
    } catch (error) {
        if (error instanceof McpError) throw error

        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        error: error.message,
                        tool: toolName,
                    }),
                },
            ],
            isError: true,
        }
    }
})

// ---------------------------------------------------------------------------
// Server startup
// ---------------------------------------------------------------------------

async function main() {
    const transport = new StdioServerTransport()
    await server.connect(transport)
    console.error(`Blend MCP server v${SERVER_VERSION} running on stdio`)
}

main().catch((error) => {
    console.error('Server error:', error.message)
    process.exit(1)
})
