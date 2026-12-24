import { describe, expect, it } from 'vitest'
import { render, screen } from '../../test-utils'
import { declarationsOf } from '../Primitives/styleRules'
import ChartV2NoData from '../../../lib/components/ChartsV2/ChartV2NoData'
import ThemeProvider from '../../../lib/context/ThemeProvider'
import { Theme } from '../../../lib/context/theme.enum'
import { FOUNDATION_THEME } from '../../../lib/tokens'

const { gray } = FOUNDATION_THEME.colors

describe('ChartV2NoData', () => {
    it.each([
        [Theme.LIGHT, gray[600]],
        [Theme.DARK, gray[400]],
    ])('colors the subtitle for the %s theme', (theme, color) => {
        render(
            <ThemeProvider theme={theme}>
                <ChartV2NoData title="Empty" subtitle="No data yet" />
            </ThemeProvider>
        )

        expect(declarationsOf(screen.getByText('No data yet'))?.color).toBe(
            color
        )
    })
})
