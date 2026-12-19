import { describe, it, expect } from 'vitest'
import { render, screen } from '../../test-utils'
import DataTable from '../../../lib/components/DataTable/DataTable'
import {
    ColumnDefinition,
    ColumnType,
    FilterType,
    SortDirection,
} from '../../../lib/components/DataTable/types'
import {
    applyColumnFilters,
    generateCSVContent,
    getUniqueColumnValues,
    searchData,
    sortData,
} from '../../../lib/components/DataTable/utils'

type Row = { id: string; flow: string[] }

const rows: Row[] = [
    { id: '1', flow: ['Beta', 'Gamma'] },
    { id: '2', flow: ['Alpha'] },
]

const columns: ColumnDefinition<Row>[] = [
    {
        field: 'flow',
        header: 'Flow',
        type: ColumnType.MULTISELECT,
        renderCell: (value: unknown) => (value as string[]).join(', '),
    },
]

const multiSelectRows = [
    { flow: { values: ['b'], labels: ['Beta'] } },
    { flow: { values: ['a'], labels: ['Alpha'] } },
]

const multiSelectColumns: ColumnDefinition<(typeof multiSelectRows)[number]>[] =
    [{ field: 'flow', header: 'Flow', type: ColumnType.MULTISELECT }]

// Every array has `Array.prototype.values`, so `'values' in cell` alone cannot
// tell a plain array from MultiSelect data (issue #1914).
describe('DataTable array cell values', () => {
    it('searches array cells', () => {
        expect(searchData(rows, { query: 'gamma' }, columns)).toEqual([rows[0]])
    })

    it('matches array cells in a multiselect filter', () => {
        expect(
            applyColumnFilters(rows, [
                {
                    field: 'flow',
                    type: FilterType.MULTISELECT,
                    value: ['Alpha'],
                },
            ])
        ).toEqual([rows[1]])
    })

    it('lists array items as filter options', () => {
        expect(getUniqueColumnValues(rows, 'flow')).toEqual([
            'Alpha',
            'Beta',
            'Gamma',
        ])
    })

    it('sorts array cells by their first item', () => {
        expect(
            sortData(
                rows,
                { field: 'flow', direction: SortDirection.ASCENDING },
                columns
            ).map((row) => row.id)
        ).toEqual(['2', '1'])
    })

    it('matches any array item in a single-select filter', () => {
        expect(
            applyColumnFilters(rows, [
                { field: 'flow', type: FilterType.SELECT, value: 'Beta' },
            ])
        ).toEqual([rows[0]])
    })

    it('exports array cells without a custom renderer', () => {
        const plainColumns: ColumnDefinition<Row>[] = [
            { field: 'flow', header: 'Flow', type: ColumnType.MULTISELECT },
        ]
        expect(generateCSVContent(rows, plainColumns)).toContain('Beta, Gamma')
    })

    it('handles empty array cells in search', () => {
        expect(
            searchData([{ id: '3', flow: [] }], { query: 'a' }, columns)
        ).toEqual([])
    })

    it('filters rows when searching array cells in the table', async () => {
        const { user } = render(
            <DataTable
                data={rows}
                columns={columns}
                idField="id"
                enableSearch
                searchPlaceholder="Search flows"
            />
        )
        await user.type(screen.getByPlaceholderText('Search flows'), 'gamma')

        expect(await screen.findByText('Beta, Gamma')).toBeInTheDocument()
        expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
    })

    describe('MultiSelect data cells', () => {
        it('searches labels', () => {
            expect(
                searchData(
                    multiSelectRows,
                    { query: 'beta' },
                    multiSelectColumns
                )
            ).toEqual([multiSelectRows[0]])
        })

        it('lists values as filter options', () => {
            expect(getUniqueColumnValues(multiSelectRows, 'flow')).toEqual([
                'a',
                'b',
            ])
        })

        it('matches values in a multiselect filter', () => {
            expect(
                applyColumnFilters(multiSelectRows, [
                    {
                        field: 'flow',
                        type: FilterType.MULTISELECT,
                        value: ['a'],
                    },
                ])
            ).toEqual([multiSelectRows[1]])
        })

        it('sorts by the first value', () => {
            expect(
                sortData(
                    multiSelectRows,
                    { field: 'flow', direction: SortDirection.ASCENDING },
                    multiSelectColumns
                )
            ).toEqual([multiSelectRows[1], multiSelectRows[0]])
        })

        it('exports labels', () => {
            expect(
                generateCSVContent(multiSelectRows, multiSelectColumns)
            ).toContain('Beta')
        })
    })
})
