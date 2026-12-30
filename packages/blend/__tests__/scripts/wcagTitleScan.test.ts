import { describe, expect, it } from 'vitest'
import {
    compareWcagBaseline,
    isAccessibilityTestFile,
    scanWcagTitles,
    validateWcagTitle,
} from '../../scripts/lib/wcagTitleScan.mjs'

describe('WCAG 2.2 title metadata', () => {
    const keyboard = 'WCAG 2.1.1 Keyboard (Level A)'
    const visible = 'WCAG 2.4.7 Focus Visible (Level AA)'

    it('matches both accessibility test conventions, not ordinary unit tests', () => {
        expect(isAccessibilityTestFile('Button.accessibility.test.tsx')).toBe(
            true
        )
        expect(
            isAccessibilityTestFile('SelectSearchAccessibility.test.tsx')
        ).toBe(true)
        expect(isAccessibilityTestFile('Button.accessibility.test.ts')).toBe(
            true
        )
        expect(isAccessibilityTestFile('Button.test.tsx')).toBe(false)
    })

    it('accepts normative names and levels, including parentheses in names', () => {
        expect(validateWcagTitle(keyboard)).toEqual([])
        expect(
            validateWcagTitle('WCAG 1.4.3 Contrast (Minimum) (Level AA)')
        ).toEqual([])
        expect(
            validateWcagTitle(`keeps focus (${keyboard}; ${visible})`)
        ).toEqual([])
        expect(validateWcagTitle(`${visible} — focus ring`)).toEqual([])
        expect(validateWcagTitle(`${visible}.`)).toEqual([])
    })

    it('rejects unknown and removed criteria and wrong or absent metadata', () => {
        expect(validateWcagTitle('WCAG 4.1.1 Parsing (Level A)')).toEqual([
            { number: '4.1.1', expected: null },
        ])
        expect(validateWcagTitle('WCAG 9.1.1 Anything (Level A)')).toEqual([
            { number: '9.1.1', expected: null },
        ])
        for (const title of [
            'WCAG 2.1.1 Keyboard (Level AA)',
            'WCAG 2.1.1 Keyboard',
            'WCAG 2.1.1 Not Keyboard (Level A)',
            'WCAG 2.1.1',
            'wcag 2.1.1 Keyboard (Level A)',
        ]) {
            expect(validateWcagTitle(title)).toEqual([
                { number: '2.1.1', expected: keyboard },
            ])
        }
        expect(
            validateWcagTitle(`${keyboard}; WCAG 2.4.7 Focus Visible`)
        ).toEqual([{ number: '2.4.7', expected: visible }])
    })

    it('does not interpret WCAG versions or broad prose as criterion tags', () => {
        expect(validateWcagTitle('WCAG 2.0, 2.1, 2.2')).toEqual([])
        expect(validateWcagTitle('axe-core checks WCAG standards')).toEqual([])
    })

    it('uses test call syntax, excludes comments and unrelated strings', () => {
        const source = `
            // it('WCAG 9.9.9', () => {})
            const example = "WCAG 9.9.9"
            console.log('WCAG 9.9.9')
            describe('${keyboard}', () => {
                it.concurrent('WCAG 2.1.1 Keyboard (Level AAA)', () => {})
                it.each([1, 2])('WCAG 2.4.7 Focus Visible', () => {})
                test['skip']('WCAG 1.4.3 Contrast (Level A)', () => {})
            })
        `
        const hits = scanWcagTitles('Widget.accessibility.test.tsx', source)
        expect(hits.map((h) => h.findings[0].number)).toEqual([
            '2.1.1',
            '2.4.7',
            '1.4.3',
        ])
        expect(hits.map((h) => h.line)).toEqual([6, 7, 8])
    })

    it('rejects computed titles with an explicit criterion instead of guessing', () => {
        const source = 'it(\x60WCAG 2.1.1 ${name}\x60, () => {})'
        expect(
            scanWcagTitles('Widget.accessibility.test.tsx', source)
        ).toMatchObject([{ findings: [{ number: null, expected: null }] }])
    })

    it('tracks exact legacy title counts and rejects stale or new allowances', () => {
        const hit = {
            file: 'Widget.accessibility.test.tsx',
            line: 2,
            title: 'WCAG 2.1.1',
            findings: [{ number: '2.1.1', expected: keyboard }],
        }
        const key = JSON.stringify([hit.file, hit.title])
        const baseline = { [key]: 1 }
        expect(compareWcagBaseline([hit], baseline).added).toEqual([])
        expect(
            compareWcagBaseline([{ ...hit, line: 4 }], baseline).stale
        ).toEqual([])
        expect(
            compareWcagBaseline([hit, { ...hit, line: 5 }], baseline).added
        ).toEqual([{ ...hit, line: 5 }])
        expect(compareWcagBaseline([], baseline).stale).toEqual([[key, 1]])
        expect(
            compareWcagBaseline(
                [{ ...hit, title: 'WCAG 2.1.1 typo' }],
                baseline
            ).added
        ).toHaveLength(1)
    })
})
