import { createRef, type ComponentType, type Ref } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '../../test-utils'
import Block from '../../../lib/components/Primitives/Block/Block'
import PrimitiveButton from '../../../lib/components/Primitives/PrimitiveButton/PrimitiveButton'
import PrimitiveInput from '../../../lib/components/Primitives/PrimitiveInput/PrimitiveInput'
import PrimitiveLink from '../../../lib/components/Primitives/PrimitiveLink'
import PrimitiveText from '../../../lib/components/Primitives/PrimitiveText/PrimitiveText'
import PrimitiveTextarea from '../../../lib/components/Primitives/PrimitiveTextArea'
import Text from '../../../lib/components/Text/Text'
import { declarationsOf } from './styleRules'

type AnyPrimitive = ComponentType<
    Record<string, unknown> & { ref?: Ref<HTMLElement> }
>

const primitives = (
    [
        ['Block', Block, 'DIV'],
        ['PrimitiveButton', PrimitiveButton, 'BUTTON'],
        ['PrimitiveInput', PrimitiveInput, 'INPUT'],
        ['PrimitiveLink', PrimitiveLink, 'A'],
        ['PrimitiveText', PrimitiveText, 'P'],
        ['PrimitiveTextarea', PrimitiveTextarea, 'TEXTAREA'],
    ] as const
).map(
    ([name, component, tag]) =>
        [name, component as unknown as AnyPrimitive, tag] as const
)

const attributesOf = (element: Element) =>
    Array.from(element.attributes)
        .map((attribute) => attribute.name)
        .filter((name) => name !== 'class' && name !== 'type')

const renderPrimitive = (
    Primitive: AnyPrimitive,
    props: Record<string, unknown>
) => render(<Primitive {...props} />).container.firstElementChild!

describe('Primitives', () => {
    let consoleError: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        expect(consoleError).not.toHaveBeenCalled()
        consoleError.mockRestore()
    })

    describe.each(primitives)('%s', (_name, Primitive, tag) => {
        it('emits only what the caller passed in a state block', () => {
            const element = renderPrimitive(Primitive, {
                opacity: 0.5,
                _hover: { color: 'blue' },
            })

            expect(declarationsOf(element)).toMatchObject({ opacity: '0.5' })
            expect(declarationsOf(element, ':hover')).toEqual({ color: 'blue' })
        })

        it('keeps zero values', () => {
            const element = renderPrimitive(Primitive, {
                opacity: 0,
                padding: 0,
                margin: 0,
            })

            expect(declarationsOf(element)).toMatchObject({
                opacity: '0',
                padding: '0',
                margin: '0',
            })
        })

        it('keeps zero values in a state block', () => {
            const element = renderPrimitive(Primitive, {
                _hover: { opacity: 0 },
            })

            expect(declarationsOf(element, ':hover')).toEqual({ opacity: '0' })
        })

        it('expands the X and Y shorthands', () => {
            const element = renderPrimitive(Primitive, {
                paddingX: 4,
                paddingY: 6,
                marginX: 8,
                marginY: 10,
            })

            expect(declarationsOf(element)).toMatchObject({
                'padding-left': '4px',
                'padding-right': '4px',
                'padding-top': '6px',
                'padding-bottom': '6px',
                'margin-left': '8px',
                'margin-right': '8px',
                'margin-top': '10px',
                'margin-bottom': '10px',
            })
        })

        it('forwards its ref', () => {
            const ref = createRef<HTMLElement>()
            render(<Primitive ref={ref} />)

            expect(ref.current?.tagName).toBe(tag)
            // React 19 also delivers a ref to a plain function component, but
            // React 18, which is a supported peer, does not.
            expect(
                (Primitive as unknown as { $$typeof: symbol }).$$typeof
            ).toBe(Symbol.for('react.forward_ref'))
        })

        it('does not leak style or state props to the DOM', () => {
            const state = { color: 'red' }
            const element = renderPrimitive(Primitive, {
                color: 'red',
                opacity: 1,
                padding: 4,
                _hover: state,
                _focus: state,
                _active: state,
                _disabled: state,
                _focusVisible: state,
            })

            expect(attributesOf(element)).toEqual([])
        })
    })

    it.each([
        ['Block', Block, { textOverflow: 'clip', outlineColor: 'red' }],
        ['PrimitiveLink', PrimitiveLink, { gap: 8, background: 'red' }],
        ['PrimitiveText', PrimitiveText, { position: 'absolute', top: 4 }],
        [
            'PrimitiveInput',
            PrimitiveInput,
            { _focusWithin: { color: 'red' }, placeholderStyles: {} },
        ],
        [
            'PrimitiveTextarea',
            PrimitiveTextarea,
            { _focusWithin: { color: 'red' }, outline: 'none' },
        ],
    ])('%s keeps its previously leaking props out of the DOM', (...args) => {
        const [, component, props] = args
        const element = renderPrimitive(
            component as unknown as AnyPrimitive,
            props
        )

        expect(attributesOf(element)).toEqual([])
    })

    it('lets a specific side win over a shorthand in any order', () => {
        const element = renderPrimitive(Block as unknown as AnyPrimitive, {
            paddingLeft: 1,
            paddingX: 4,
        })

        expect(declarationsOf(element)).toEqual({
            'padding-left': '1px',
            'padding-right': '4px',
        })
    })

    it('forwards a ref through Text, with and without a variant', () => {
        const plain = createRef<HTMLElement>()
        const heading = createRef<HTMLElement>()
        render(
            <>
                <Text ref={plain}>plain</Text>
                <Text ref={heading} variant="heading.xl">
                    heading
                </Text>
            </>
        )

        expect(plain.current?.tagName).toBe('P')
        expect(heading.current?.tagName).toBe('H2')
        expect((Text as unknown as { $$typeof: symbol }).$$typeof).toBe(
            Symbol.for('react.forward_ref')
        )
    })

    it.each([
        ['PrimitiveButton', PrimitiveButton],
        ['PrimitiveLink', PrimitiveLink],
    ])('%s lets backgroundColor win over background', (...args) => {
        const element = renderPrimitive(args[1] as unknown as AnyPrimitive, {
            backgroundColor: 'red',
            background: 'blue',
        })

        expect(getComputedStyle(element).backgroundColor).toMatch(
            /^(red|rgb\(255, 0, 0\))$/
        )
    })

    it('applies placeholderStyles on top of placeholderColor', () => {
        const element = renderPrimitive(
            PrimitiveInput as unknown as AnyPrimitive,
            { placeholderColor: 'red', placeholderStyles: { opacity: 0 } }
        )

        expect(declarationsOf(element, '::placeholder')).toEqual({
            color: 'red',
            opacity: '0',
        })
    })

    it.each([
        ['PrimitiveInput', PrimitiveInput],
        ['PrimitiveTextarea', PrimitiveTextarea],
    ])('%s keeps _focusVisible styles beside its outline reset', (...args) => {
        const element = renderPrimitive(args[1] as unknown as AnyPrimitive, {
            _focusVisible: { color: 'blue' },
        })

        expect(declarationsOf(element, ':focus-visible')).toEqual({
            color: 'blue',
            outline: 'none !important',
        })
    })

    describe('PrimitiveButton', () => {
        it('keeps a border through a hover that does not set one', () => {
            const element = renderPrimitive(
                PrimitiveButton as unknown as AnyPrimitive,
                {
                    border: '1px solid red',
                    _hover: { backgroundColor: 'blue' },
                }
            )

            expect(declarationsOf(element)?.border).toBe('1px solid red')
            expect(declarationsOf(element, ':hover')).toEqual({
                'background-color': 'blue',
            })
        })

        it('keeps its default border when the prop is falsy but not zero', () => {
            const element = renderPrimitive(
                PrimitiveButton as unknown as AnyPrimitive,
                { border: false }
            )

            expect(declarationsOf(element)?.border).toBe('none')
        })

        it('dims a disabled button only when _disabled is not styled', () => {
            const dimmed = renderPrimitive(
                PrimitiveButton as unknown as AnyPrimitive,
                { disabled: true }
            )
            const styled = renderPrimitive(
                PrimitiveButton as unknown as AnyPrimitive,
                { disabled: true, _disabled: { color: 'gray' } }
            )

            expect(declarationsOf(dimmed)?.opacity).toBe('0.6')
            expect(declarationsOf(styled)?.opacity).toBe('1')
        })
    })
})
