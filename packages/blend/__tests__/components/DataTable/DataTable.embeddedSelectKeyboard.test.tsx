import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../test-utils'
import DataTable from '../../../lib/components/DataTable/DataTable'
import {
    ColumnDefinition,
    ColumnType,
} from '../../../lib/components/DataTable/types'
import SingleSelectV2 from '../../../lib/components/SingleSelectV2/SingleSelectV2'
import MultiSelectV2 from '../../../lib/components/MultiSelectV2/MultiSelectV2'
import SelectListV2 from '../../../lib/components/SelectListV2/SelectListV2'

type Row = { id: number; name: string; status: string }

const rows: Row[] = [
    { id: 1, name: 'Ada', status: 'active' },
    { id: 2, name: 'Grace', status: 'inactive' },
]

const options = [
    {
        items: [
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
            { label: 'Archived', value: 'archived' },
        ],
    },
]

const flushTimers = () => new Promise((resolve) => setTimeout(resolve, 20))

const renderTable = (
    renderStatus: (row: Row) => React.ReactNode,
    onRowClick?: (row: Row, index: number) => void
) => {
    const columns: ColumnDefinition<Row>[] = [
        {
            field: 'name',
            header: 'Name',
            type: ColumnType.TEXT,
            isSortable: false,
        },
        {
            field: 'status',
            header: 'Status',
            type: ColumnType.TEXT,
            isSortable: false,
            renderCell: (_value, row) => renderStatus(row),
        },
    ]
    const utils = render(
        <DataTable
            columns={columns}
            data={rows}
            idField="id"
            showFooter={false}
            onRowClick={onRowClick}
        />
    )
    return utils
}

describe('DataTable keyboard handling with embedded selects', () => {
    it('leaves arrow keys and Enter to a portaled SingleSelectV2 dropdown', async () => {
        const onSelect = vi.fn()
        const { user } = renderTable((row) =>
            row.id === 1 ? (
                <SingleSelectV2
                    label="Status"
                    placeholder="Pick status"
                    items={options}
                    selected=""
                    onSelect={onSelect}
                />
            ) : (
                row.status
            )
        )

        await user.click(screen.getByRole('combobox', { name: 'Status' }))
        const listbox = await screen.findByRole('listbox')

        await user.keyboard('{ArrowDown}')
        await user.keyboard('{ArrowDown}')
        await flushTimers()

        expect(listbox).toBeInTheDocument()
        expect(listbox.contains(document.activeElement)).toBe(true)
        expect(document.activeElement).toHaveAttribute('role', 'option')

        await user.keyboard('{Enter}')
        expect(onSelect).toHaveBeenCalledTimes(1)
    })

    it('leaves arrow keys and Space to the portaled select-all row', async () => {
        const onChange = vi.fn()
        const { user } = renderTable((row) =>
            row.id === 1 ? (
                <MultiSelectV2
                    label="Statuses"
                    placeholder="Pick statuses"
                    items={options}
                    selectedValues={[]}
                    onChange={onChange}
                    enableSelectAll
                />
            ) : (
                row.status
            )
        )

        await user.click(screen.getByRole('combobox', { name: 'Statuses' }))
        await screen.findByRole('listbox')

        await user.keyboard('{ArrowDown}')
        await user.keyboard('{ArrowUp}')
        await flushTimers()

        const selectAll = screen.getByRole('checkbox', { name: /select all/i })
        expect(document.activeElement).toBe(selectAll)

        await user.keyboard(' ')
        expect(onChange).toHaveBeenCalled()
    })

    it('leaves arrow keys to an inline SelectListV2 listbox', async () => {
        const { user } = renderTable((row) =>
            row.id === 1 ? (
                <SelectListV2
                    aria-label="Status list"
                    items={options}
                    selected=""
                    onSelect={() => {}}
                />
            ) : (
                row.status
            )
        )

        const listbox = screen.getByRole('listbox', { name: 'Status list' })
        listbox.focus()
        await user.keyboard('{ArrowDown}')
        await flushTimers()

        expect(document.activeElement).toBe(listbox)
    })

    it('still moves the focused cell with arrow keys', async () => {
        const { user, container } = renderTable((row) => row.status)

        const firstCell = container.querySelector(
            '[data-row-index="0"][data-col-index="0"]'
        ) as HTMLElement
        firstCell.focus()
        await user.keyboard('{ArrowDown}')

        await waitFor(() =>
            expect(document.activeElement).toBe(
                container.querySelector(
                    '[data-row-index="1"][data-col-index="0"]'
                )
            )
        )
    })

    it('still activates the focused row with Enter', async () => {
        const onRowClick = vi.fn()
        const { user, container } = renderTable((row) => row.status, onRowClick)

        const cell = container.querySelector(
            '[data-row-index="1"][data-col-index="0"]'
        ) as HTMLElement
        cell.focus()
        await user.keyboard('{Enter}')

        expect(onRowClick).toHaveBeenCalledWith(rows[1], 1)
    })
})
