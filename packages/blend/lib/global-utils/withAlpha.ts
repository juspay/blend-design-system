const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

/**
 * Returns `color` at the given opacity (0 to 1).
 *
 * A hex color becomes `rgba()`, which React Native can parse too. A brand can
 * supply any CSS color, so everything else falls back to `color-mix()`.
 */
export const withAlpha = (color: string, alpha: number): string => {
    const hex = HEX_RE.exec(color)?.[1]
    if (!hex) {
        return `color-mix(in srgb, ${color} ${alpha * 100}%, transparent)`
    }
    const full = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
