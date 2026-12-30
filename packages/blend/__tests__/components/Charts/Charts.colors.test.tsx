import React from 'react'
import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest'
import { fireEvent, render, waitFor } from '../../test-utils'
import { Charts, ChartType, CoreChart } from '../../../lib/components/Charts'
import type {
    ChartsProps,
    NewNestedDataPoint,
} from '../../../lib/components/Charts'
import { getFunnelStages } from '../../../lib/components/Charts/FunnelChart'
import { lightenHexColor } from '../../../lib/components/Charts/ChartUtils'
import {
    createSeriesColorResolver,
    DEFAULT_COLORS,
} from '../../../lib/components/Charts/utils'
import ChartLegends from '../../../lib/components/Charts/ChartLegend'

// jsdom has no layout, so give the chart a fixed size. Everything else in
// Recharts is real: these tests compare the legend with the rendered marks.
vi.mock('recharts', async (importOriginal) => {
    const actual = await importOriginal<typeof import('recharts')>()
    return {
        ...actual,
        ResponsiveContainer: ({
            children,
        }: {
            children: React.ReactElement<{ width: number; height: number }>
        }) => React.cloneElement(children, { width: 800, height: 300 }),
    }
})

const SERIES = Array.from({ length: 10 }, (_, i) => `Series ${i}`)
const DEFAULTS = DEFAULT_COLORS.map(({ color }) => color)
// The palette from issue #1638.
const PALETTE = [
    '#12B981',
    '#EF4444',
    '#8B5CF6',
    '#3B83F6',
    '#F59E0C',
    '#EC4899',
]
const cycle = (palette: string[], count = SERIES.length) =>
    Array.from({ length: count }, (_, i) => palette[i % palette.length])

const unkeyed = (palette: string[]) =>
    palette.map((color, i) => ({ key: `unrelated-${i}`, color }))

const point = (val: number) => ({
    primary: { label: 'Value', val },
    aux: [
        { label: 'x', val },
        { label: 'y', val },
    ],
})

const makeData = (keys: string[] = SERIES): NewNestedDataPoint[] =>
    ['Jan', 'Feb'].map((name) => ({
        name,
        data: Object.fromEntries(keys.map((key, i) => [key, point(i + 1)])),
    }))

const LEGEND_ITEM_WIDTH = 40
let containerWidth = 400
const originalGetRect = HTMLElement.prototype.getBoundingClientRect

beforeAll(() => {
    HTMLElement.prototype.getBoundingClientRect = function () {
        const width =
            this.tagName === 'BUTTON' ? LEGEND_ITEM_WIDTH : containerWidth
        return new DOMRect(0, 0, width, 20)
    }
})
afterAll(() => {
    HTMLElement.prototype.getBoundingClientRect = originalGetRect
})
beforeEach(() => {
    containerWidth = 400
})

const legendColors = (root: ParentNode): Record<string, string> =>
    Object.fromEntries(
        [...root.querySelectorAll('[data-element="chart-legend-color"]')].map(
            (swatch) => [
                swatch.closest('button')?.textContent ?? '',
                swatch.getAttribute('data-id') ?? '',
            ]
        )
    )

const attributes = (root: ParentNode, selector: string, name: string) =>
    [...root.querySelectorAll(selector)].map((el) => el.getAttribute(name))

const lineColors = (root: ParentNode) =>
    attributes(root, 'path.recharts-line-curve', 'stroke')

const moreButton = (root: ParentNode) =>
    [...root.querySelectorAll('button')].find((button) =>
        /more/.test(button.textContent ?? '')
    )

const inOrder = (byName: Record<string, string>, names = SERIES) =>
    names.map((name) => byName[name])

const renderWithOpenMenu = async (props: Partial<ChartsProps> = {}) => {
    const result = render(
        <Charts chartType={ChartType.LINE} data={makeData()} {...props} />
    )
    await waitFor(() => expect(moreButton(result.container)).toBeTruthy())
    const visible = Object.keys(legendColors(result.container))
    await result.user.click(moreButton(result.container)!)
    await waitFor(() =>
        expect(Object.keys(legendColors(document))).toHaveLength(SERIES.length)
    )
    return { ...result, visible }
}

describe('Charts series colors (issue #1638)', () => {
    describe('legend, "+N more" menu and lines agree', () => {
        const keyed = SERIES.map((key, i) => ({
            key,
            color: `#0000${(16 + i).toString(16)}`,
        }))
        const partial = [
            { key: 'Series 7', color: '#ABCDEF' },
            { key: 'Series 2', color: '#FEDCBA' },
        ]
        const partialExpected = cycle(DEFAULTS)
        partialExpected[7] = '#ABCDEF'
        partialExpected[2] = '#FEDCBA'

        it.each<[string, Partial<ChartsProps>, string[]]>([
            ['no colors', {}, cycle(DEFAULTS)],
            [
                'a palette keyed to no series',
                { colors: unkeyed(PALETTE) },
                [...PALETTE, ...DEFAULTS].slice(0, SERIES.length),
            ],
            [
                'colors keyed to every series, in another order',
                { colors: [...keyed].reverse() },
                keyed.map(({ color }) => color),
            ],
            [
                'colors keyed to some series',
                { colors: partial },
                partialExpected,
            ],
            [
                'legends in another order than the data',
                {
                    legends: [...SERIES].reverse().map((title) => ({ title })),
                },
                cycle(DEFAULTS),
            ],
        ])('with %s', async (_, props, expected) => {
            const { container, visible } = await renderWithOpenMenu(props)

            expect(visible.length).toBeGreaterThan(0)
            expect(visible.length).toBeLessThan(SERIES.length)
            expect(inOrder(legendColors(document))).toEqual(expected)
            expect(lineColors(container)).toEqual(expected)
        })
    })

    it('keeps colors when the overflow cutoff changes', async () => {
        containerWidth = 260
        const narrow = await renderWithOpenMenu({ colors: unkeyed(PALETTE) })
        const narrowColors = legendColors(document)
        narrow.unmount()

        containerWidth = 500
        const wide = await renderWithOpenMenu({ colors: unkeyed(PALETTE) })

        expect(wide.visible.length).toBeGreaterThan(narrow.visible.length)
        expect(legendColors(document)).toEqual(narrowColors)
    })

    it('keeps the color of a series selected from the menu', async () => {
        const { container, user, visible } = await renderWithOpenMenu({
            colors: unkeyed(PALETTE),
        })
        const index = visible.length
        const name = SERIES[index]
        const expected = cycle(PALETTE)
        const item = [
            ...document.querySelectorAll<HTMLElement>(
                'button[data-element="chart-legend-text"]'
            ),
        ].find((button) => button.textContent === name)

        await user.click(item!)
        await user.unhover(item!)
        fireEvent.blur(item!)

        await waitFor(() =>
            expect(lineColors(container)[index]).toBe(expected[index])
        )
        expect(inOrder(legendColors(container), visible)).toEqual(
            expected.slice(0, index)
        )
    })

    it('lightens other lines on hover without changing the hovered one', async () => {
        const { container } = render(
            <Charts
                chartType={ChartType.LINE}
                data={makeData(SERIES.slice(0, 3))}
                colors={unkeyed(PALETTE)}
                showAllLegends
            />
        )
        const button = container.querySelector(
            'button[data-id="Series 1"]'
        ) as HTMLElement

        fireEvent.mouseEnter(button)

        // The hovered line is drawn last so that it sits on top.
        await waitFor(() =>
            expect(lineColors(container)).toEqual([
                lightenHexColor(PALETTE[0]),
                lightenHexColor(PALETTE[2]),
                PALETTE[1],
            ])
        )
    })

    it('cycles the palette when showAllLegends shows more series than colors', () => {
        const { container } = render(
            <Charts
                chartType={ChartType.LINE}
                data={makeData()}
                showAllLegends
            />
        )

        expect(inOrder(legendColors(container))).toEqual(cycle(DEFAULTS))
        expect(lineColors(container)).toEqual(cycle(DEFAULTS))
    })

    it.each([
        [ChartType.BAR, '.recharts-bar-rectangle path', 2],
        [ChartType.AREA, 'path.recharts-area-area', 1],
        [ChartType.PIE, '.recharts-pie-sector path', 1],
        [ChartType.SCATTER, '.recharts-scatter-symbol path', 2],
    ])(
        'matches the legend in a %s chart',
        async (type, selector, perSeries) => {
            const keys = SERIES.slice(0, 4)
            const { container } = render(
                <Charts
                    chartType={type}
                    data={makeData(keys)}
                    colors={unkeyed(PALETTE)}
                    showAllLegends
                />
            )
            const expected = PALETTE.slice(0, 4)

            expect(inOrder(legendColors(container), keys)).toEqual(expected)
            await waitFor(() =>
                expect(attributes(container, selector, 'fill')).toEqual(
                    expected.flatMap((color) => Array(perSeries).fill(color))
                )
            )
        }
    )

    describe('scatter series that first appear after the first data point', () => {
        const data = [
            { name: 'a', data: { A: point(1) } },
            { name: 'b', data: { A: point(2), B: point(3) } },
        ]
        const cases: [string, ChartsProps['colors'], string, string][] = [
            ['no colors', undefined, DEFAULTS[0], DEFAULTS[1]],
            [
                'only the first series keyed',
                [{ key: 'A', color: '#FF0000' }],
                '#FF0000',
                DEFAULTS[1],
            ],
            [
                'only the late series keyed',
                [{ key: 'B', color: '#FF0000' }],
                DEFAULTS[0],
                '#FF0000',
            ],
            [
                'a one-color palette',
                unkeyed(['#FF0000']),
                '#FF0000',
                DEFAULTS[0],
            ],
        ]

        it.each(cases)(
            'get their own color and legend entry with %s',
            (_, colors, a, b) => {
                const { container } = render(
                    <Charts
                        chartType={ChartType.SCATTER}
                        data={data}
                        colors={colors}
                        showAllLegends
                    />
                )

                expect(legendColors(container)).toEqual({ A: a, B: b })
                expect(
                    attributes(
                        container,
                        '.recharts-scatter-symbol path',
                        'fill'
                    )
                ).toEqual([a, a, b])
            }
        )

        it.each(cases)('match in CoreChart with %s', (_, colors, a, b) => {
            const { container } = render(
                <CoreChart
                    chartType={ChartType.SCATTER}
                    data={data}
                    colors={colors}
                />
            )

            expect(
                attributes(container, '.recharts-scatter-symbol path', 'fill')
            ).toEqual([a, a, b])
        })
    })

    it('does not give every series the color of a short unmatched palette', () => {
        const keys = ['Success', 'Pending', 'Refunded']
        const { container } = render(
            <Charts
                chartType={ChartType.LINE}
                data={makeData(keys)}
                colors={[{ key: 'Failed', color: '#FF0000' }]}
                showAllLegends
            />
        )
        const expected = ['#FF0000', DEFAULTS[0], DEFAULTS[1]]

        expect(lineColors(container)).toEqual(expected)
        expect(inOrder(legendColors(container), keys)).toEqual(expected)
    })

    it.each([[['A', 'B', 'C', 'D']], [['0', '1', '2', '3']]])(
        'uses plain color strings from untyped callers for series %j',
        (keys) => {
            const { container } = render(
                <Charts
                    chartType={ChartType.LINE}
                    data={makeData(keys)}
                    colors={
                        [
                            '#111111',
                            '#222222',
                        ] as unknown as ChartsProps['colors']
                    }
                    showAllLegends
                />
            )
            const expected = ['#111111', '#222222', DEFAULTS[0], DEFAULTS[1]]

            expect(lineColors(container)).toEqual(expected)
            expect(inOrder(legendColors(container), keys)).toEqual(expected)
        }
    )

    it('uses the series color for the scatter tooltip', async () => {
        const formatter = vi.fn(() => 'formatted')
        const { container } = render(
            <Charts
                chartType={ChartType.SCATTER}
                data={makeData(['A', 'B'])}
                colors={unkeyed(PALETTE)}
                tooltip={{ formatter }}
            />
        )

        // Retried as a whole: Recharts recreates the symbols while they animate
        // in, and the first hover of a series only marks it as hovered.
        await waitFor(() => {
            const symbols = container.querySelectorAll(
                '.recharts-scatter-symbol'
            )
            fireEvent.mouseEnter(symbols[symbols.length - 1])
            expect(formatter).toHaveBeenLastCalledWith(
                expect.objectContaining({ seriesName: 'B', color: PALETTE[1] })
            )
        })
    })

    it.each([
        ['no stage', 'visitors'],
        ['a stage', 'Started'],
    ])('matches funnel stages when the data key names %s', (_, dataKey) => {
        const stages = ['Visited', 'Started', 'Completed']
        const data = stages.map((name, i) => ({
            name,
            data: { [dataKey]: point(100 - i) },
        }))
        const palettes = [
            undefined,
            unkeyed(PALETTE),
            unkeyed(PALETTE.slice(0, 2)),
            [{ key: 'visitors', color: '#4F46E5' }],
            [{ key: 'Started', color: '#4F46E5' }],
        ]

        for (const colors of palettes) {
            const { container, unmount } = render(
                <Charts
                    chartType={ChartType.FUNNEL}
                    data={data}
                    colors={colors}
                    legends={stages.map((title) => ({ title }))}
                    showAllLegends
                />
            )
            expect(inOrder(legendColors(container), stages)).toEqual(
                getFunnelStages(data, [], colors ?? DEFAULT_COLORS).map(
                    ({ color }) => color
                )
            )
            unmount()
        }
    })

    it('honors color keys in the stacked legend', () => {
        const { container } = render(
            <ChartLegends
                stacked
                chartContainerRef={React.createRef<HTMLDivElement>() as never}
                keys={['A', 'B']}
                colors={[
                    { key: 'B', color: '#BBBBBB' },
                    { key: 'A', color: '#AAAAAA' },
                ]}
                handleLegendClick={vi.fn()}
                handleLegendEnter={vi.fn()}
                handleLegendLeave={vi.fn()}
                selectedKeys={[]}
                setSelectedKeys={vi.fn()}
                hoveredKey={null}
                activeKeys={[]}
            />
        )

        expect(legendColors(container)).toEqual({ A: '#AAAAAA', B: '#BBBBBB' })
    })
})

describe('createSeriesColorResolver', () => {
    it('falls back to the default colors for an empty palette', () => {
        const resolve = createSeriesColorResolver([], SERIES)
        expect(SERIES.map((key) => resolve(key))).toEqual(cycle(DEFAULTS))
    })

    it('accepts plain color strings as a positional palette', () => {
        const resolve = createSeriesColorResolver(['red', 'blue'], SERIES)
        expect(SERIES.slice(0, 3).map((key) => resolve(key))).toEqual([
            'red',
            'blue',
            DEFAULTS[0],
        ])
    })

    it('skips default colors the palette already contains', () => {
        const palette = [DEFAULTS[1].toLowerCase(), '#111111']
        const resolve = createSeriesColorResolver(unkeyed(palette), SERIES)
        const sequence = [
            ...palette,
            ...DEFAULTS.filter((color) => color !== DEFAULTS[1]),
        ]
        expect(SERIES.map((key) => resolve(key))).toEqual(cycle(sequence))
    })

    it('uses the first entry when a key is repeated', () => {
        const resolve = createSeriesColorResolver(
            [
                { key: 'A', color: 'red' },
                { key: 'A', color: 'blue' },
            ],
            ['A']
        )
        expect(resolve('A')).toBe('red')
    })
})

describe('lightenHexColor', () => {
    it('lightens hex colors, expanding shorthand', () => {
        expect(lightenHexColor('#336699')).toMatch(/^#[0-9a-f]{6}$/)
        expect(lightenHexColor('#336699')).not.toBe('#336699')
        expect(lightenHexColor('#369')).toBe(lightenHexColor('#336699'))
    })

    it.each(['rgb(1, 2, 3)', 'rebeccapurple', 'var(--brand)'])(
        'returns %s unchanged',
        (color) => {
            expect(lightenHexColor(color)).toBe(color)
        }
    )
})
