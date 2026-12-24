import type { CSSProperties } from 'react'
import type { BlockProps } from '../Primitives/Block/Block'
import type {
    DrawerV2Direction,
    DrawerV2TokensType,
} from './drawerV2.tokens.types'

export const isVerticalDrawer = (direction: DrawerV2Direction): boolean =>
    direction === 'top' || direction === 'bottom'

/** React reads a bare number as a multiplier; the font tokens mean pixels. */
const toLineHeight = (value: string | number | undefined) =>
    typeof value === 'number' ? `${value}px` : value

export const getDrawerV2TextStyle = (
    tokens: DrawerV2TokensType['header']['title']
): CSSProperties => ({
    margin: 0,
    color: tokens.color,
    fontSize: tokens.fontSize,
    fontWeight: tokens.fontWeight,
    lineHeight: toLineHeight(tokens.lineHeight),
})

/**
 * vaul slides a panel by its own size (`--initial-transform`, 100%). A panel
 * that floats off its edge has to travel that gap too, or a strip of it stays on
 * screen until it unmounts.
 */
export const getSlideDistanceStyle = (
    offset: string | number | undefined
): CSSProperties => {
    // calc() rejects a unitless value, including 0.
    const gap =
        typeof offset === 'number' || offset === '0' ? `${offset}px` : offset
    return {
        '--initial-transform': `calc(100% + ${gap ?? '0px'})`,
    } as CSSProperties
}

/**
 * Pins the panel to its edge. With snap points vaul slides a full-size panel
 * along the drag axis, so the panel must fill that axis instead of hugging its
 * content.
 */
export const getDrawerV2ContentLayout = (
    direction: DrawerV2Direction,
    hasSnapPoints: boolean,
    content: DrawerV2TokensType['content']
): BlockProps => {
    const offset = content.offset[direction]
    const edge = { [direction]: offset }

    if (isVerticalDrawer(direction)) {
        return {
            ...edge,
            left: offset,
            right: offset,
            ...(hasSnapPoints
                ? { height: '100%', maxHeight: content.snapPointMaxSize }
                : { maxHeight: content.maxHeight }),
        }
    }

    return {
        ...edge,
        top: offset,
        bottom: offset,
        ...(hasSnapPoints
            ? { width: '100%', maxWidth: content.snapPointMaxSize }
            : { width: content.width, maxWidth: content.maxWidth }),
    }
}
