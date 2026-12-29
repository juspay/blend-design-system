const GREEN = '#00C951' // jp-green-500
const BLUE = '#2B7FFF' // jp-primary-500
const RED = '#FB2C36' // jp-red-500
const YELLOW = '#FF8904' // jp-orange-400
const PURPLE = '#AD46FF' // jp-purple-500
const CYAN = '#00D492' // jp-green-400

export const DEFAULT_COLORS = [
    { key: '0', color: GREEN },
    { key: '1', color: BLUE },
    { key: '2', color: RED },
    { key: '3', color: YELLOW },
    { key: '4', color: PURPLE },
    { key: '5', color: CYAN },
]

type SeriesColor = { key: string; color: string } | string

const getColorValue = (color: SeriesColor | undefined): string | undefined =>
    (typeof color === 'string' ? color : color?.color) || undefined

/**
 * Builds the one color lookup shared by the legend, its overflow menu and the
 * rendered chart, so a series keeps the same color everywhere (issue #1638).
 *
 * 1. A color whose `key` equals the series key always wins.
 * 2. If no color is keyed to any series, `colors` is a positional palette and
 *    is cycled in series order.
 * 3. If only some series are keyed, the rest cycle DEFAULT_COLORS, so they
 *    don't borrow a color that belongs to another series.
 *
 * Position is the index in `seriesKeys` (data order), never the index in a
 * reordered or sliced list. `fallbackIndex` applies only to names that aren't
 * in `seriesKeys`, such as funnel stages; those always use the palette by
 * position, matching `getFunnelStages`.
 */
export const createSeriesColorResolver = (
    colors: SeriesColor[],
    seriesKeys: string[]
): ((key: string, fallbackIndex?: number) => string) => {
    const colorByKey = new Map<string, string>()
    for (const color of colors) {
        const value = getColorValue(color)
        if (
            value &&
            typeof color === 'object' &&
            color !== null &&
            !colorByKey.has(color.key)
        ) {
            colorByKey.set(color.key, value)
        }
    }

    const isKeyedPalette = seriesKeys.some((key) => colorByKey.has(key))

    return (key, fallbackIndex = 0) => {
        const keyedColor = colorByKey.get(key)
        if (keyedColor) return keyedColor

        const seriesIndex = seriesKeys.indexOf(key)
        const isSeries = seriesIndex !== -1
        const position = isSeries ? seriesIndex : fallbackIndex
        const paletteColor =
            isSeries && isKeyedPalette
                ? undefined
                : getColorValue(colors[position % colors.length])

        return (
            paletteColor ??
            DEFAULT_COLORS[position % DEFAULT_COLORS.length].color
        )
    }
}
