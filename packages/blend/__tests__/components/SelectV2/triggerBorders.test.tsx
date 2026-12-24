import { describe, expect, it } from 'vitest'
import { render } from '../../test-utils'
import { declarationsOf } from '../Primitives/styleRules'
import { MultiSelectV2 } from '../../../lib/components/MultiSelectV2'
import { getMultiSelectV2Tokens } from '../../../lib/components/MultiSelectV2/multiSelectV2.tokens'
import { SingleSelectV2 } from '../../../lib/components/SingleSelectV2'
import { getSingleSelectV2Tokens } from '../../../lib/components/SingleSelectV2/singleSelectV2.tokens'
import { stripImportant } from '../../../lib/components/SelectV2/stripImportant'
import ThemeProvider from '../../../lib/context/ThemeProvider'
import type { ComponentTokenOverrides } from '../../../lib/context/ThemeContext'
import { Theme } from '../../../lib/context/theme.enum'
import { FOUNDATION_THEME } from '../../../lib/tokens'

const items = [{ groupLabel: 'Fruits', items: [{ label: 'A', value: 'a' }] }]

type SetupOptions = {
    theme?: Theme
    foundationTokens?: typeof FOUNDATION_THEME
    componentTokens?: ComponentTokenOverrides
    error?: boolean
}

const setup = ({ error = false, ...theme }: SetupOptions = {}) => {
    const errorState = { show: error, message: 'Required' }
    const { container } = render(
        <ThemeProvider {...theme}>
            <MultiSelectV2
                label="Multi"
                placeholder="Pick"
                items={items}
                selectedValues={['a']}
                onChange={() => {}}
                error={errorState}
            />
            <SingleSelectV2
                label="Single"
                placeholder="Pick"
                items={items}
                selected="a"
                onSelect={() => {}}
                error={errorState}
            />
            <SingleSelectV2
                label="Grouped"
                placeholder="Pick"
                items={items}
                selected="a"
                onSelect={() => {}}
                singleSelectGroupPosition="left"
            />
        </ThemeProvider>
    )
    const all = (name: string) =>
        container.querySelectorAll(`[data-element="${name}"]`)
    const [single, grouped] = all('single-select-button')
    return {
        multi: all('multi-select-button')[0],
        clear: all('clear-button')[0],
        single,
        grouped,
    }
}

const { gray, red } = FOUNDATION_THEME.colors
const solid = (color: unknown) => `1px solid ${color}`

/** Same override on both breakpoints of a slot. */
const both = <T,>(tokens: T) => ({ sm: tokens, lg: tokens })

/** What a token file pulled before the `!important`s were removed holds. */
const withImportant = <T,>(node: T, inOutline = false): T => {
    if (typeof node === 'string') {
        return (
            inOutline && node.includes('solid') ? `${node} !important` : node
        ) as T
    }
    if (node === null || typeof node !== 'object') return node
    return Object.fromEntries(
        Object.entries(node).map(([key, value]) => [
            key,
            withImportant(value, inOutline || key === 'outline'),
        ])
    ) as T
}

describe('V2 select borders', () => {
    it.each([Theme.LIGHT, Theme.DARK])('%s tokens have no !important', (t) => {
        const tokens = [
            getMultiSelectV2Tokens(FOUNDATION_THEME, t),
            getSingleSelectV2Tokens(FOUNDATION_THEME, t),
        ]
        expect(JSON.stringify(tokens)).not.toContain('!important')
    })

    it('keeps the default borders', () => {
        const { multi, clear, single, grouped } = setup()

        for (const suffix of ['', ':hover', ':focus']) {
            expect(declarationsOf(multi, suffix)?.outline).toBe(
                solid(gray[200])
            )
            expect(declarationsOf(single, suffix)?.border).toBe(
                solid(gray[200])
            )
            expect(declarationsOf(grouped, suffix)?.['border-right']).toBe(
                '0px'
            )
        }
        expect(declarationsOf(clear)?.outline).toBe(solid(gray[200]))
        expect(declarationsOf(clear, ':focus')?.outline).toBe(solid(gray[400]))
    })

    it('keeps the error border through hover and focus', () => {
        const { multi, clear, single } = setup({ error: true })

        for (const suffix of ['', ':hover', ':focus']) {
            expect(declarationsOf(multi, suffix)?.outline).toBe(solid(red[600]))
            expect(declarationsOf(single, suffix)?.border).toBe(solid(red[600]))
        }
        expect(declarationsOf(clear)?.outline).toBe(solid(red[600]))
    })

    it('takes the clear button focus color from the foundation tokens', () => {
        const { clear } = setup({
            foundationTokens: {
                ...FOUNDATION_THEME,
                colors: {
                    ...FOUNDATION_THEME.colors,
                    gray: { ...gray, 400: '#00AA00' },
                },
            },
        })

        expect(declarationsOf(clear, ':focus')?.outline).toBe(solid('#00AA00'))
    })

    it('applies hover and focus overrides written without !important', () => {
        const outline = {
            container: { hover: '1px solid blue', focus: '1px solid blue' },
        }
        const { multi, clear, single } = setup({
            componentTokens: {
                MULTI_SELECT_V2: both({
                    trigger: {
                        outline,
                        clearButton: { outline: { focus: '1px solid blue' } },
                    },
                }),
                SINGLE_SELECT_V2: both({ trigger: { outline } }),
            },
        })

        // The idle border must stay plain, or it would beat both states.
        expect(declarationsOf(multi)?.outline).toBe(solid(gray[200]))
        expect(declarationsOf(single)?.border).toBe(solid(gray[200]))
        for (const suffix of [':hover', ':focus']) {
            expect(declarationsOf(multi, suffix)?.outline).toBe(
                '1px solid blue'
            )
            expect(declarationsOf(single, suffix)?.border).toBe(
                '1px solid blue'
            )
        }
        expect(declarationsOf(clear, ':focus')?.outline).toBe('1px solid blue')
    })

    it('renders a token file that still has !important as before', () => {
        const { multi, clear, single, grouped } = setup({
            componentTokens: {
                MULTI_SELECT_V2: withImportant(
                    getMultiSelectV2Tokens(FOUNDATION_THEME)
                ),
                SINGLE_SELECT_V2: withImportant(
                    getSingleSelectV2Tokens(FOUNDATION_THEME)
                ),
            },
        })

        for (const suffix of ['', ':hover', ':focus']) {
            expect(declarationsOf(multi, suffix)?.outline).toBe(
                solid(gray[200])
            )
            expect(declarationsOf(single, suffix)?.border).toBe(
                solid(gray[200])
            )
            // An !important border would redraw the edge a group collapses.
            expect(declarationsOf(grouped, suffix)?.border).toBe(
                solid(gray[200])
            )
        }
        expect(declarationsOf(clear, ':focus')?.outline).toBe(solid(gray[400]))
    })
})

describe('stripImportant', () => {
    it.each([
        ['1px solid red !important', '1px solid red'],
        ['1px solid red!IMPORTANT ', '1px solid red'],
        ['1px solid red', '1px solid red'],
        [undefined, undefined],
        [0, 0],
    ])('%s -> %s', (value, expected) => {
        expect(stripImportant(value)).toBe(expected)
    })
})
