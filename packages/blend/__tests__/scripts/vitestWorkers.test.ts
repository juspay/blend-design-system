import { describe, expect, it } from 'vitest'
import { resolveMaxWorkers } from '../../vitest.workers'

const GiB = 1024 ** 3

describe('resolveMaxWorkers', () => {
    it('caps local workers by both CPU and memory budget across the 16 GiB boundary', () => {
        expect(resolveMaxWorkers({}, 16 * GiB, 10)).toBe(4)
        expect(resolveMaxWorkers({}, 17 * GiB, 16)).toBe(6)
        expect(resolveMaxWorkers({}, 32 * GiB, 16)).toBe(6)
        expect(resolveMaxWorkers({}, 32 * GiB, 4)).toBe(2)
        expect(resolveMaxWorkers({}, 16 * GiB, 1)).toBe(1)
    })

    it('defers to Vitest defaults in CI and treats falsy/blank CI values as local', () => {
        expect(resolveMaxWorkers({ CI: 'true' }, 16 * GiB, 10)).toBeUndefined()
        expect(resolveMaxWorkers({ CI: '1' }, 16 * GiB, 10)).toBeUndefined()
        expect(resolveMaxWorkers({ CI: 'false' }, 16 * GiB, 10)).toBe(4)
        expect(resolveMaxWorkers({ CI: ' FALSE ' }, 16 * GiB, 10)).toBe(4)
        expect(resolveMaxWorkers({ CI: '0' }, 16 * GiB, 10)).toBe(4)
        expect(resolveMaxWorkers({ CI: '   ' }, 16 * GiB, 10)).toBe(4)
    })
})
