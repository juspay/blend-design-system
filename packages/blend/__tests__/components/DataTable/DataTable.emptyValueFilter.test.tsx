import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../test-utils'
import DataTable from '../../../lib/components/DataTable/DataTable'
import {
    ColumnDefinition,
    ColumnType,
    DataTableProps,
    EMPTY_FILTER_VALUE,
    FilterType,
} from '../../../lib/components/DataTable/types'
import { getFilterOptions } from '../../../lib/components/DataTable/TableHeader/utils'
import {
    applyColumnFilters,
    isEmptyCellValue,
} from '../../../lib/components/DataTable/utils'

vi.mock('@tanstack/react-virtual', async (importOriginal) => {
    const actual =
        await importOriginal<typeof import('@tanstack/react-virtual')>()

    return {
        ...actual,
        useVirtualizer: ({
            count,
            getItemKey,
        }: {
            count: number
            getItemKey?: (index: number) => string | number
        }) => ({
            getVirtualItems: () =>
                Array.from({ length: count }, (_, index) => ({
                    index,
                    key: getItemKey?.(index) ?? index,
                    start: index * 40,
                })),
            getTotalSize: () => count * 40,
            measureElement: vi.fn(),
        }),
    }
})

type Row = { id: number; dim?: string | null }

const rows: Row[] = [
    { id: 1, dim: 'A' },
    { id: 2, dim: null },
    { id: 3, dim: '' },
    { id: 4, dim: 'B' },
]

const createColumns = (
    overrides: Partial<ColumnDefinition<Row>> = {}
): ColumnDefinition<Row>[] => [
    {
        field: 'id',
        header: 'Id',
        type: ColumnType.TEXT,
        renderCell: (_value, row) => <span>{`row-${row.id}`}</span>,
    },
    {
        field: 'dim',
        header: 'Dim',
        type: ColumnType.TEXT,
        filterType: FilterType.MULTISELECT,
        isSortable: false,
        ...overrides,
    } as ColumnDefinition<Row>,
]

const table = (
    columns: ColumnDefinition<Row>[],
    props: Partial<DataTableProps<Row>> = {}
) => (
    <DataTable
        data={rows}
        columns={columns}
        idField="id"
        enableFiltering
        {...props}
    />
)

const openFilter = async (user: ReturnType<typeof render>['user']) => {
    await user.click(screen.getByRole('button', { name: 'Filter Dim' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Filter' }))
}

const visibleRowIds = () =>
    screen.getAllByText(/^row-\d+$/).map((node) => node.textContent)

const optionLabels = (role: 'menuitemcheckbox' | 'menuitemradio') =>
    screen.getAllByRole(role).map((node) => node.textContent)

const looseColumn = (overrides = {}) =>
    ({
        field: 'dim',
        header: 'Dim',
        type: ColumnType.SELECT,
        ...overrides,
    }) as ColumnDefinition<Record<string, unknown>>

const labelsFor = (
    data: Record<string, unknown>[],
    overrides: object = { emptyValueLabel: 'Unknown' }
) => getFilterOptions(looseColumn(overrides), data).map(({ label }) => label)

describe('DataTable emptyValueLabel', () => {
    describe('filter options', () => {
        const data = [{ dim: 'A' }, { dim: null }, { dim: '' }]

        it('adds one option, last, reported as EMPTY_FILTER_VALUE', () => {
            expect(labelsFor(data)).toEqual(['A', 'Unknown'])
            expect(
                getFilterOptions(
                    looseColumn({ emptyValueLabel: 'Unknown' }),
                    data
                ).at(-1)?.value
            ).toBe(EMPTY_FILTER_VALUE)
        })

        it.each([{}, { emptyValueLabel: '' }])(
            'keeps the current options when the label is unset: %o',
            (overrides) => {
                expect(labelsFor(data, overrides)).toEqual(['A'])
            }
        )

        it('adds nothing when no row is empty', () => {
            expect(
                labelsFor([{ dim: 'A' }, { dim: false }, { dim: 0 }])
            ).toEqual(expect.not.arrayContaining(['Unknown']))
            expect(labelsFor([])).toEqual([])
        })

        it('offers the option when every row is empty', () => {
            expect(labelsFor([{ dim: null }, {}])).toEqual(['Unknown'])
        })

        it('appends to explicit filterOptions without duplicating it', () => {
            const a = { id: 'a', label: 'A', value: 'A' }
            const own = { id: 'none', label: 'None', value: EMPTY_FILTER_VALUE }

            expect(
                labelsFor(data, {
                    emptyValueLabel: 'Unknown',
                    filterOptions: [a],
                })
            ).toEqual(['A', 'Unknown'])
            expect(
                labelsFor(data, {
                    emptyValueLabel: 'Unknown',
                    filterOptions: [own, a],
                })
            ).toEqual(['None', 'A'])
        })
    })

    describe('isEmptyCellValue', () => {
        it.each([
            [null],
            [undefined],
            [''],
            ['  '],
            [[]],
            [[null, '']],
            [{ values: [] }],
            [{ text: '' }],
            [{ label: ' ', sublabel: 'x' }],
            [{ value: null }],
            [{ selectedValue: undefined, options: [{ value: 'x' }] }],
            [{ date: '' }],
            [{ name: '', id: 5 }],
        ])('treats %o as empty', (value) => {
            expect(isEmptyCellValue(value)).toBe(true)
        })

        it.each([
            [0],
            [false],
            [NaN],
            ['null'],
            [['', 'A']],
            [{ values: ['A'] }],
            [{ text: 'A' }],
            [{ value: 'x', label: undefined }],
            [{ value: '', label: 'None' }],
            [{ selectedValue: 0 }],
            [{ name: 'A' }],
            [{}],
            [new Date()],
        ])('treats %o as a value', (value) => {
            expect(isEmptyCellValue(value)).toBe(false)
        })
    })

    describe('applyColumnFilters', () => {
        const idsFor = (type: FilterType, value: string | string[]) =>
            applyColumnFilters(rows, [
                { field: 'dim', type, value, operator: 'equals' },
            ]).map(({ id }) => id)

        it('matches empty rows, alone or together with other values', () => {
            const { MULTISELECT, SELECT } = FilterType
            expect(idsFor(MULTISELECT, [EMPTY_FILTER_VALUE])).toEqual([2, 3])
            expect(idsFor(MULTISELECT, ['A', EMPTY_FILTER_VALUE])).toEqual([
                1, 2, 3,
            ])
            expect(idsFor(SELECT, EMPTY_FILTER_VALUE)).toEqual([2, 3])
        })

        it('still leaves empty rows out of ordinary filters', () => {
            expect(idsFor(FilterType.MULTISELECT, ['A'])).toEqual([1])
            expect(idsFor(FilterType.SELECT, 'A')).toEqual([1])
            expect(idsFor(FilterType.TEXT, EMPTY_FILTER_VALUE)).toEqual([])
        })
    })

    it('filters, combines, reopens and clears in a multiselect filter', async () => {
        const onFilterChange = vi.fn()
        const { user } = render(
            table(createColumns({ emptyValueLabel: 'Unknown' }), {
                onFilterChange,
            })
        )

        await openFilter(user)
        await screen.findByRole('menuitemcheckbox', { name: /Unknown/ })
        expect(optionLabels('menuitemcheckbox')).toEqual(['A', 'B', 'Unknown'])

        await user.click(
            screen.getByRole('menuitemcheckbox', { name: /Unknown/ })
        )
        await waitFor(() => expect(visibleRowIds()).toEqual(['row-2', 'row-3']))
        expect(onFilterChange).toHaveBeenLastCalledWith([
            {
                field: 'dim',
                type: FilterType.MULTISELECT,
                value: [EMPTY_FILTER_VALUE],
                operator: 'equals',
            },
        ])

        await user.click(screen.getByRole('menuitemcheckbox', { name: /^A/ }))
        await waitFor(() =>
            expect(visibleRowIds()).toEqual(['row-1', 'row-2', 'row-3'])
        )

        await user.keyboard('{Escape}')
        await waitFor(() =>
            expect(
                screen.queryByRole('menuitemcheckbox', { name: /Unknown/ })
            ).not.toBeInTheDocument()
        )
        if (!screen.queryByRole('menuitem', { name: 'Filter' })) {
            await user.click(screen.getByRole('button', { name: 'Filter Dim' }))
        }
        await user.click(
            await screen.findByRole('menuitem', { name: 'Filter' })
        )
        expect(
            await screen.findByRole('menuitemcheckbox', { name: /Unknown/ })
        ).toHaveAttribute('aria-checked', 'true')

        await user.click(screen.getByRole('menuitem', { name: 'Clear Filter' }))
        await waitFor(() => expect(visibleRowIds()).toHaveLength(4))
        expect(onFilterChange).toHaveBeenLastCalledWith([])
    })

    it('filters by the empty option in a single-select filter', async () => {
        const { user } = render(
            table(
                createColumns({
                    filterType: FilterType.SELECT,
                    emptyValueLabel: 'Unknown',
                })
            )
        )

        await openFilter(user)
        await user.click(
            await screen.findByRole('menuitemradio', { name: 'Unknown' })
        )

        await waitFor(() => expect(visibleRowIds()).toEqual(['row-2', 'row-3']))
    })

    it('reports the marker and leaves rows alone with server-side filtering', async () => {
        const onFilterChange = vi.fn()
        const { user } = render(
            table(createColumns({ emptyValueLabel: 'Unknown' }), {
                enableFiltering: false,
                serverSideFiltering: true,
                onFilterChange,
            })
        )

        await openFilter(user)
        await user.click(
            await screen.findByRole('menuitemcheckbox', { name: /Unknown/ })
        )

        expect(onFilterChange.mock.lastCall?.[0][0].value).toEqual([
            EMPTY_FILTER_VALUE,
        ])
        expect(visibleRowIds()).toHaveLength(4)
    })

    it('passes the original empty value to renderCell and onRowClick', async () => {
        const onRowClick = vi.fn()
        const renderCell = vi.fn((value: unknown) => (
            <span>{value ? String(value) : 'No dim'}</span>
        ))
        const { user } = render(
            table(createColumns({ emptyValueLabel: 'Unknown', renderCell }), {
                onRowClick,
            })
        )

        expect(renderCell.mock.calls.map(([value]) => value)).toContain(null)
        expect(screen.queryByText('Unknown')).not.toBeInTheDocument()

        await user.click(screen.getByText('row-2'))
        expect(onRowClick.mock.lastCall?.[0]).toEqual({ id: 2, dim: null })
    })

    it('updates an open filter when only the label changes', async () => {
        const { user, rerender } = render(
            table(createColumns({ emptyValueLabel: 'Unknown' }))
        )
        await openFilter(user)
        await screen.findByRole('menuitemcheckbox', { name: /Unknown/ })

        rerender(table(createColumns({ emptyValueLabel: 'Inconnu' })))

        expect(
            await screen.findByRole('menuitemcheckbox', { name: /Inconnu/ })
        ).toBeInTheDocument()
        expect(
            screen.queryByRole('menuitemcheckbox', { name: /Unknown/ })
        ).not.toBeInTheDocument()
    })
})
