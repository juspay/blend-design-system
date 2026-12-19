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

const columns = [
    {
        field: 'flow',
        header: 'Flow',
        type: ColumnType.MULTISELECT,
        renderCell: (value: unknown) => (value as string[]).join(', '),
    },
] as unknown as ColumnDefinition<Row>[]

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

    it('exports array cells', () => {
        expect(generateCSVContent(rows, columns)).toContain('Beta, Gamma')
    })

    it('keeps MultiSelect data cells working', () => {
        const data = [
            { flow: { values: ['b'], labels: ['Beta'] } },
            { flow: { values: ['a'], labels: ['Alpha'] } },
        ]
        expect(
            searchData(data, { query: 'beta' }, [
                { field: 'flow', header: 'Flow' } as ColumnDefinition<
                    (typeof data)[number]
                >,
            ])
        ).toEqual([data[0]])
        expect(getUniqueColumnValues(data, 'flow')).toEqual(['a', 'b'])
    })

    it('does not crash when typing in the search box', async () => {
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
})
