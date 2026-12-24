import { describe, expect, it } from 'vitest'
import { withAlpha } from '../../lib/global-utils/withAlpha'

describe('withAlpha', () => {
    it.each([
        ['#EFF6FF', 0.15, 'rgba(239, 246, 255, 0.15)'],
        ['#0f8', 0.5, 'rgba(0, 255, 136, 0.5)'],
        [
            'var(--brand)',
            0.1,
            'color-mix(in srgb, var(--brand) 10%, transparent)',
        ],
    ])('%s at %s', (color, alpha, expected) => {
        expect(withAlpha(color, alpha)).toBe(expected)
    })
})
