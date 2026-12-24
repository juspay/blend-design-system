import {
    ColumnType,
    DataTable,
    SortDirection,
    type DataTableProps,
} from '@juspay/blend-design-system'
import Block from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import Text from '../../../../../packages/blend/lib/components/Text/Text'
import {
    choices,
    definePlayground,
    json,
    list,
    number,
    numbers,
    omit,
    options,
    slot,
    texts,
    toggle,
    toggles,
} from '../../engine/definePlayground'
import { IGNORED } from '../data'

type Row = Record<string, unknown>

const data: Row[] = [
    { id: 'order_81723', customer: 'Asha Rao', method: 'UPI', amount: 4999 },
    { id: 'order_81724', customer: 'Dev Patel', method: 'Card', amount: 1250 },
    { id: 'order_81725', customer: 'Mei Lin', method: 'UPI', amount: 799 },
    { id: 'order_81726', customer: 'Omar Aziz', method: 'Card', amount: 15400 },
]

const columns: DataTableProps<Row>['columns'] = [
    { field: 'id', header: 'Order', type: ColumnType.TEXT },
    {
        field: 'customer',
        header: 'Customer',
        type: ColumnType.TEXT,
        isSortable: true,
    },
    { field: 'method', header: 'Method', type: ColumnType.TEXT },
    {
        field: 'amount',
        header: 'Amount (₹)',
        type: ColumnType.NUMBER,
        isSortable: true,
    },
]

const MANY_ROWS: Row[] = Array.from({ length: 200 }, (_, index) => ({
    ...data[index % data.length],
    id: `order_${index + 1}`,
}))

const DATED_COLUMNS: DataTableProps<Row>['columns'] = [
    { field: 'id', header: 'Order', type: ColumnType.TEXT },
    {
        field: 'paidOn',
        header: 'Paid on',
        type: ColumnType.DATE,
        isSortable: true,
    },
    {
        field: 'amount',
        header: 'Amount (₹)',
        type: ColumnType.NUMBER,
        isSortable: true,
    },
]

const DATED_ROWS: Row[] = [
    { id: 'order_81723', paidOn: { date: '2026-06-24' }, amount: 4999 },
    { id: 'order_81724', paidOn: { date: '2026-06-22' }, amount: 1250 },
    { id: 'order_81725', paidOn: { date: '2026-06-23' }, amount: 799 },
]

const ROW_SUMMARY = {
    value: ({ row }: { row: Row }) => (
        <Block padding={16}>
            <Text variant="body.md">
                {`${row.customer} paid ₹${row.amount} by ${row.method}.`}
            </Text>
        </Block>
    ),
    code: '({ row }) => `${row.customer} paid ₹${row.amount} by ${row.method}.`',
}

const SECOND_ROW = {
    value: (_: Row, index: number) => index === 1,
    code: '(_, index) => index === 1',
}

const DIM_SMALL = {
    value: (row: Row) => ({ opacity: Number(row.amount) < 1000 ? 0.5 : 1 }),
    code: '(row) => ({ opacity: Number(row.amount) < 1000 ? 0.5 : 1 })',
}

const SERVER = 'For rows fetched from a server.'
const FUNCTION = 'Takes a function that decides row by row.'
const PIVOT = 'Only applies with enablePivotTable.'

export default definePlayground<DataTableProps<Row>, { className?: string }>({
    name: 'DataTable',
    component: DataTable,
    initial: { title: 'Orders', data, columns, idField: 'id' },
    defaults: {
        showHeader: true,
        showToolbar: true,
        showFooter: true,
        showActionsColumn: true,
        showBulkActionBar: true,
        enableColumnManager: true,
        skeletonVariant: 'pulse',
    },
    controls: {
        ...texts('Content', [
            'title',
            'description',
            'searchPlaceholder',
            'dateLabel',
        ]),
        ...toggles('Appearance', [
            'showHeader',
            'showToolbar',
            'showSettings',
            'showFooter',
        ]),
        ...toggles('State', [
            'isLoading',
            'error',
            'showEmptyState',
            'showSkeleton',
        ]),
        skeletonVariant: options('State', ['pulse', 'wave', 'shimmer']),
        ...toggles('Behaviour', [
            'enableSearch',
            'enableFiltering',
            'enableColumnManager',
            'enableColumnReordering',
            'enableRowSelection',
            'enableRowExpansion',
            'showBulkActionBar',
            'enableInlineEdit',
            'showActionsColumn',
            'enableRowAnimation',
            'enablePivotTable',
        ]),
        renderExpandedRow: choices('Slots', { Summary: ROW_SUMMARY }),
        isRowLoading: choices('State', { 'Second row': SECOND_ROW }),
        getRowStyle: choices('Appearance', { 'Dim small orders': DIM_SMALL }),
        rowActions: toggle('Behaviour', {
            as: (_, emit) => ({
                slot1: {
                    id: 'refund',
                    text: 'Refund',
                    onClick: emit('rowActions.slot1.onClick'),
                },
            }),
            asCode: () =>
                "{ slot1: { id: 'refund', text: 'Refund', onClick: () => {} } }",
        }),
        bulkActions: toggle('Behaviour', {
            as: (_, emit) => ({
                showSelectAll: true,
                showDeselectAll: true,
                showExport: true,
                onSelectAll: emit('bulkActions.onSelectAll'),
                onDeselectAll: emit('bulkActions.onDeselectAll'),
            }),
            asCode: () =>
                '{ showSelectAll: true, showDeselectAll: true, showExport: true }',
        }),
        columnManagerMaxSelections: number('Behaviour', { min: 1 }),
        columnManagerAlwaysSelected: list('Behaviour'),
        ...numbers('Layout', [
            'columnFreeze',
            'columnFreezeRight',
            'columnManagerWidth',
            'mobileColumnsToShow',
        ]),
        ...texts('Behaviour', ['idField']),
        ...texts('Layout', ['tableBodyHeight']),
        headerSlot1: slot('Slots'),
        headerSlot2: slot('Slots'),
        columns: json('Data', { enums: { type: { ColumnType } } }),
        data: json('Data'),
        defaultSort: json('Data', { enums: { direction: { SortDirection } } }),
        pagination: json('Data'),
        descriptionTooltipProps: omit('Positions the description’s tooltip.'),
        serverSideSearch: omit(SERVER),
        serverSideFiltering: omit(SERVER),
        serverSidePagination: omit(SERVER),
        enableAdvancedFilter: omit('Needs an advancedFilterComponent.'),
        advancedFilterComponent: omit('Takes your own filter component.'),
        advancedFilters: omit('Holds the state of your filter component.'),
        columnManagerPrimaryAction: omit('Adds a button to the column menu.'),
        columnManagerSecondaryAction: omit('Adds a button to the column menu.'),
        renderErrorState: omit('Takes a function that draws the error.'),
        renderEmptyState: omit('Takes a function that draws the empty table.'),
        isRowExpandable: omit(FUNCTION),
        rowSelectionConfig: omit(FUNCTION),
        exportConfig: omit('Takes a file name, scope and formatters.'),
        rowAnimationConfig: omit('Only applies with enableRowAnimation.'),
        pivotTableConfig: omit(PIVOT),
        isHoverable: omit(IGNORED),
    },
    events: [
        'onSortChange',
        'onSearchChange',
        'onFilterChange',
        'onPageChange',
        'onPageSizeChange',
        'onRowClick',
        'onRowSelectionChange',
        'onRowSave',
        'onRowCancel',
        'onFieldChange',
        'onColumnReorder',
    ],
    presets: {
        'Search and filter': { enableSearch: true, enableFiltering: true },
        'Expandable rows': {
            enableRowExpansion: true,
            renderExpandedRow: ROW_SUMMARY.value,
        },
        'Row and bulk actions': {
            enableRowSelection: true,
            rowActions: true,
            bulkActions: true,
        },
        'Date column': { columns: DATED_COLUMNS, data: DATED_ROWS },
        '200 rows': {
            data: MANY_ROWS,
            pagination: { currentPage: 1, pageSize: 10, totalRows: 200 },
        },
        'Inline editing': {
            enableInlineEdit: true,
            columns: columns.map((column) => ({
                ...column,
                isEditable: column.field !== 'id',
            })) as typeof columns,
        },
        Empty: { data: [], showEmptyState: true },
    },
    previewWidth: '100%',
})
