import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { render } from '../../test-utils'
import { declarationsOf } from '../Primitives/styleRules'
import { NumberInputV2 } from '../../../lib/components/InputsV2/NumberInputV2'
import { OTPInputV2 } from '../../../lib/components/InputsV2/OTPInputV2'
import { TextAreaV2 } from '../../../lib/components/InputsV2/TextAreaV2'
import { TextInputV2 } from '../../../lib/components/InputsV2/TextInputV2'
import { TagV2 } from '../../../lib/components/TagV2'
import ThemeProvider from '../../../lib/context/ThemeProvider'
import { Theme } from '../../../lib/context/theme.enum'
import { FOUNDATION_THEME } from '../../../lib/tokens'

const brand = {
    ...FOUNDATION_THEME,
    colors: {
        ...FOUNDATION_THEME.colors,
        primary: {
            ...FOUNDATION_THEME.colors.primary,
            50: '#00ff00',
            600: '#ff0000',
        },
    },
}

const inputs: [string, ReactElement, boolean][] = [
    ['TextInputV2', <TextInputV2 value="" onChange={() => {}} />, true],
    ['NumberInputV2', <NumberInputV2 value={1} onChange={() => {}} />, true],
    ['OTPInputV2', <OTPInputV2 value="" onChange={() => {}} />, true],
    // The text area has never tinted its background on focus.
    ['TextAreaV2', <TextAreaV2 value="" onChange={() => {}} />, false],
]

const focusOf = (
    ui: ReactElement,
    theme: Theme,
    foundationTokens = FOUNDATION_THEME
) => {
    const { container } = render(
        <ThemeProvider theme={theme} foundationTokens={foundationTokens}>
            {ui}
        </ThemeProvider>
    )
    return declarationsOf(container.querySelector('input, textarea')!, ':focus')
}

describe.each([Theme.LIGHT, Theme.DARK])('V2 focus styles (%s)', (theme) => {
    it.each(inputs)('%s keeps the default ring', (_name, ui, tinted) => {
        const focus = focusOf(ui, theme)

        expect(focus?.['box-shadow']).toBe('0 0 0 3px #EFF6FF')
        expect(focus?.['background-color']).toBe(
            tinted ? 'rgba(239, 246, 255, 0.15)' : undefined
        )
    })

    it.each(inputs)('%s follows the brand color', (_name, ui, tinted) => {
        const focus = focusOf(ui, theme, brand)

        expect(focus?.['box-shadow']).toBe('0 0 0 3px #00ff00')
        expect(focus?.['background-color']).toBe(
            tinted ? 'rgba(0, 255, 0, 0.15)' : undefined
        )
    })

    it.each([
        ['default', FOUNDATION_THEME, '#0561E2', 'rgba(5, 97, 226, 0.1)'],
        ['brand', brand, '#ff0000', 'rgba(255, 0, 0, 0.1)'],
    ])('TagV2 uses the %s color', (_name, foundationTokens, color, glow) => {
        const { container } = render(
            <ThemeProvider theme={theme} foundationTokens={foundationTokens}>
                <TagV2 text="Tag" onClick={() => {}} />
            </ThemeProvider>
        )

        expect(
            declarationsOf(
                container.querySelector('[data-tag="Tag"]')!,
                ':focus-visible'
            )
        ).toEqual({
            outline: `2px solid ${color}`,
            'outline-offset': '2px',
            'box-shadow': `0 0 0 3px ${glow}`,
        })
    })
})
