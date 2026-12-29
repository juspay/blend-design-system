import { describe, expect, it } from 'vitest'
import { assertAccessibility, createComponentMatcher } from './assertions'

describe('lazy jest-axe helpers in unit project', () => {
    it('passes for an accessible element', async () => {
        const container = document.createElement('div')
        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = 'Save'
        container.appendChild(button)

        await expect(assertAccessibility(container)).resolves.toBeUndefined()

        const matcher = createComponentMatcher('TestButton')
        const result = await matcher.toBeAccessible(container)
        expect(result.pass).toBe(true)
    })

    it('detects accessibility violations for both helpers', async () => {
        const container = document.createElement('div')
        const unnamedButton = document.createElement('button')
        unnamedButton.type = 'button'
        container.appendChild(unnamedButton)

        await expect(assertAccessibility(container)).rejects.toThrow(
            /button-name/
        )

        const matcher = createComponentMatcher('TestButton')
        const result = await matcher.toBeAccessible(container)
        expect(result.pass).toBe(false)
    })
})
