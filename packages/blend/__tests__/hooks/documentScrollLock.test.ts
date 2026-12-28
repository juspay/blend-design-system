import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { acquireDocumentScrollLock } from '../../lib/hooks/documentScrollLock'

const setScroll = (x: number, y: number) => {
    Object.defineProperty(window, 'scrollX', { configurable: true, value: x })
    Object.defineProperty(window, 'scrollY', { configurable: true, value: y })
}

const bodyStyle = (property: string) =>
    document.body.style.getPropertyValue(property)

/** A second, independently bundled copy of the module (micro-frontends). */
const loadSecondCopy = async () => {
    vi.resetModules()
    return await import('../../lib/hooks/documentScrollLock')
}

describe('acquireDocumentScrollLock', () => {
    beforeEach(() => {
        setScroll(0, 700)
        vi.mocked(window.scrollTo).mockClear()
    })

    afterEach(() => {
        document.body.removeAttribute('style')
        document.documentElement.removeAttribute('style')
        setScroll(0, 0)
    })

    it('pins the page at its scroll position and puts it back', () => {
        setScroll(30, 700)
        const release = acquireDocumentScrollLock()

        expect(bodyStyle('position')).toBe('fixed')
        expect(bodyStyle('top')).toBe('-700px')
        expect(bodyStyle('left')).toBe('-30px')
        expect(
            document.documentElement.style.getPropertyValue('overflow-y')
        ).toBe('hidden')

        release()

        expect(document.body.style.length).toBe(0)
        expect(document.documentElement.style.length).toBe(0)
        expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(30, 700)
    })

    it.each([
        ['first in, first out', [0, 1]],
        ['last in, first out', [1, 0]],
    ])('holds the page until the last lock goes: %s', (_name, order) => {
        const releases = [acquireDocumentScrollLock()]
        // Pinning <body> collapses the document, so browsers now report 0.
        setScroll(0, 0)
        releases.push(acquireDocumentScrollLock())

        expect(bodyStyle('top')).toBe('-700px')

        releases[order[0]]()
        expect(bodyStyle('position')).toBe('fixed')
        expect(bodyStyle('top')).toBe('-700px')
        expect(window.scrollTo).not.toHaveBeenCalled()

        releases[order[1]]()
        expect(bodyStyle('position')).toBe('')
        expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 700)
    })

    it('ignores a repeated release', () => {
        const first = acquireDocumentScrollLock()
        const second = acquireDocumentScrollLock()

        first()
        first()
        expect(bodyStyle('position')).toBe('fixed')

        second()
        expect(bodyStyle('position')).toBe('')
    })

    it('restores inline styles the page already had', () => {
        document.body.style.setProperty('position', 'relative', 'important')
        document.body.style.setProperty('height', '150%')
        document.body.style.setProperty('overflow-y', 'scroll')
        document.documentElement.style.setProperty('overflow-x', 'clip')

        const release = acquireDocumentScrollLock()
        expect(bodyStyle('position')).toBe('fixed')
        expect(bodyStyle('overflow-y')).toBe('hidden')

        release()

        expect(bodyStyle('position')).toBe('relative')
        expect(document.body.style.getPropertyPriority('position')).toBe(
            'important'
        )
        expect(bodyStyle('height')).toBe('150%')
        expect(bodyStyle('overflow-y')).toBe('scroll')
        expect(bodyStyle('overflow-x')).toBe('')
        expect(
            document.documentElement.style.getPropertyValue('overflow-x')
        ).toBe('clip')
    })

    it('leaves alone a style someone else changed during the lock', () => {
        const release = acquireDocumentScrollLock()
        // vaul pins <body> this way on Safari: same value, higher priority.
        document.body.style.setProperty('position', 'fixed', 'important')
        document.body.style.setProperty('height', 'auto')

        release()

        expect(bodyStyle('position')).toBe('fixed')
        expect(bodyStyle('height')).toBe('auto')
        expect(bodyStyle('width')).toBe('')
    })

    it.each([
        ['first copy unlocks first', [0, 1]],
        ['second copy unlocks first', [1, 0]],
    ])('coordinates two copies of Blend: %s', async (_name, order) => {
        document.body.style.setProperty('position', 'relative')
        const secondCopy = await loadSecondCopy()
        expect(secondCopy.acquireDocumentScrollLock).not.toBe(
            acquireDocumentScrollLock
        )

        const releases = [acquireDocumentScrollLock()]
        setScroll(0, 0)
        releases.push(secondCopy.acquireDocumentScrollLock())
        expect(bodyStyle('top')).toBe('-700px')

        releases[order[0]]()
        expect(bodyStyle('position')).toBe('fixed')

        releases[order[1]]()
        expect(bodyStyle('position')).toBe('relative')
        expect(bodyStyle('top')).toBe('')
        expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 700)
    })
})
