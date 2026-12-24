/** Sample data shared by several playgrounds. */
export const GATEWAY_GROUPS = [
    {
        groupLabel: 'Cards',
        showSeparator: true,
        items: [
            { label: 'HDFC', value: 'hdfc', subLabel: '98.2% success' },
            { label: 'ICICI', value: 'icici', subLabel: '97.6% success' },
        ],
    },
    {
        groupLabel: 'UPI',
        items: [
            { label: 'Axis', value: 'axis' },
            {
                label: 'Yes Bank',
                value: 'yes',
                disabled: true,
                tooltip: 'Down for maintenance',
            },
        ],
    },
]

export const MANY_GATEWAYS = [
    {
        items: Array.from({ length: 500 }, (_, index) => ({
            label: `Gateway ${index + 1}`,
            value: `gateway-${index + 1}`,
        })),
    },
]

/** Reasons that apply to the same prop on every select. */
export const SELECT_OMISSIONS = {
    endReachedThreshold: 'Only applies with onEndReached.',
    loadingComponent: 'Only shown while more items load.',
} as const

/** Some V1 types declare props their component never reads. */
export const IGNORED = 'Declared in the types, but the component ignores it.'
