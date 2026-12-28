import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join, relative } from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { scanFiles, walk } from '../../scripts/lib/i18nScan.mjs'

/** The scanner behind the `i18n:check` build gate. */
describe('i18nScan', () => {
    let root: string

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'i18n-scan-'))
    })

    afterEach(() => {
        rmSync(root, { recursive: true, force: true })
    })

    const write = (path: string, source: string) => {
        const file = join(root, path)
        mkdirSync(join(file, '..'), { recursive: true })
        writeFileSync(file, source)
        return file
    }

    const kinds = (source: string) =>
        scanFiles([write('lib/sample.ts', source)]).map(
            ({ kind }: { kind: string }) => kind
        )

    it('flags toLocale*String calls with and without a locale', () => {
        expect(kinds('d.toLocaleDateString()')).toEqual(['host-locale'])
        // Locale-aware, but it throws on a malformed tag during render.
        expect(kinds('d.toLocaleDateString(locale, options)')).toEqual([
            'direct-locale',
        ])
        expect(kinds('n.toLocaleString(undefined, options)')).toEqual([
            'direct-locale',
        ])
    })

    it('flags case and compare calls given an unguarded locale', () => {
        for (const call of [
            's.toLocaleLowerCase(locale)',
            's.toLocaleUpperCase(locale)',
            's.localeCompare(other, locale)',
            's?.localeCompare(other, options.locale)',
        ]) {
            expect(kinds(call), call).toEqual(['direct-locale'])
        }
    })

    it('accepts case and compare calls that cannot throw', () => {
        for (const call of [
            's.toLocaleLowerCase()',
            's.toLocaleLowerCase(resolveLocale(locale))',
            's.toLocaleUpperCase(DEFAULT_LOCALE)',
            's.localeCompare(other)',
            's.localeCompare(other, undefined, { numeric: true })',
            's.localeCompare(other, resolveLocale(locale))',
        ]) {
            expect(kinds(call), call).toEqual([])
        }
    })

    it('flags formatter constructors but not Intl.Locale', () => {
        expect(kinds('new Intl.NumberFormat(locale)')).toEqual([
            'intl-constructor',
        ])
        expect(kinds('new Intl.Locale(locale)')).toEqual([])
    })

    it('honours i18n-ignore on the line or the line above', () => {
        expect(kinds('d.toLocaleString(l) // i18n-ignore')).toEqual([])
        expect(kinds('// i18n-ignore\nd.toLocaleString(l)')).toEqual([])
    })

    it('walks every folder, including ones named accessibility', () => {
        write('lib/components/Button/accessibility/aria.tsx', '')
        write('lib/components/Button/Button.tsx', '')
        write('lib/utils/accessibility/aria.ts', '')

        const found = walk(join(root, 'lib')).map((file: string) =>
            relative(root, file).split('\\').join('/')
        )

        expect(found.sort()).toEqual([
            'lib/components/Button/Button.tsx',
            'lib/components/Button/accessibility/aria.tsx',
            'lib/utils/accessibility/aria.ts',
        ])
    })
})
