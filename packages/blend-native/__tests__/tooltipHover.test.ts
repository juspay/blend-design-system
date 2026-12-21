import { describe, it, expect, vi } from 'vitest'
import { subscribePointerHover } from '../src/components/Tooltip/tooltipHover'

describe('subscribePointerHover', () => {
    it('opens on pointerenter and closes on pointerleave of a DOM node', () => {
        const node = new EventTarget()
        const enter = vi.fn()
        const leave = vi.fn()
        const unsubscribe = subscribePointerHover(node, enter, leave)
        node.dispatchEvent(new Event('pointerenter'))
        node.dispatchEvent(new Event('pointerleave'))
        expect(enter).toHaveBeenCalledTimes(1)
        expect(leave).toHaveBeenCalledTimes(1)
        unsubscribe()
        node.dispatchEvent(new Event('pointerenter'))
        expect(enter).toHaveBeenCalledTimes(1)
    })

    it('is a no-op for a native view or no node', () => {
        expect(() =>
            subscribePointerHover({}, vi.fn(), vi.fn())()
        ).not.toThrow()
        expect(() =>
            subscribePointerHover(null, vi.fn(), vi.fn())()
        ).not.toThrow()
    })
})
