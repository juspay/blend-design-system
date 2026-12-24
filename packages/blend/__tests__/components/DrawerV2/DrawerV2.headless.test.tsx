import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '../../test-utils'
import {
    DrawerV2,
    DrawerV2Body,
    DrawerV2Close,
    DrawerV2Content,
    DrawerV2Description,
    DrawerV2Footer,
    DrawerV2Header,
    DrawerV2NestedRoot,
    DrawerV2Overlay,
    DrawerV2Portal,
    DrawerV2Title,
    DrawerV2Trigger,
} from '../../../lib/components/DrawerV2'

// Headless is the default and a published contract: consumers style every part
// themselves (see the drawer migration guide). Blend must add no styling, class
// or element of its own here. Issue #1888.

const DIRECTIONS = ['top', 'bottom', 'left', 'right'] as const

/** Radix ids depend on how many hooks ran before them, so they are blanked. */
const markup = () =>
    document.body.innerHTML.replace(/radix-[^"\s]+/g, 'radix-id')

const renderDrawer = (
    direction: (typeof DIRECTIONS)[number] = 'bottom',
    consumer: { className?: string; style?: React.CSSProperties } = {}
) =>
    render(
        <DrawerV2 open direction={direction}>
            <DrawerV2Trigger>Open</DrawerV2Trigger>
            <DrawerV2Portal>
                <DrawerV2Overlay data-testid="overlay" {...consumer} />
                <DrawerV2Content data-testid="content" {...consumer}>
                    <DrawerV2Header data-testid="header" {...consumer}>
                        <DrawerV2Title {...consumer}>Title</DrawerV2Title>
                        <DrawerV2Description {...consumer}>
                            Description
                        </DrawerV2Description>
                    </DrawerV2Header>
                    <DrawerV2Body data-testid="body" {...consumer}>
                        Body
                    </DrawerV2Body>
                    <DrawerV2Footer data-testid="footer" {...consumer}>
                        <DrawerV2Close>Close</DrawerV2Close>
                    </DrawerV2Footer>
                </DrawerV2Content>
            </DrawerV2Portal>
        </DrawerV2>
    )

describe('DrawerV2 headless (default)', () => {
    it.each(DIRECTIONS)('renders the same bare markup (%s)', (direction) => {
        renderDrawer(direction)
        expect(markup()).toMatchSnapshot()
    })

    it('passes className and style through untouched', () => {
        renderDrawer('right', {
            className: 'fixed p-5',
            style: { width: '320px' },
        })
        expect(markup()).toMatchSnapshot()
        for (const id of ['overlay', 'content', 'header', 'body', 'footer']) {
            expect(screen.getByTestId(id).className).toBe('fixed p-5')
        }
    })

    it('renders a nested drawer the same way', () => {
        render(
            <DrawerV2 open>
                <DrawerV2Portal>
                    <DrawerV2Content>
                        <DrawerV2Title>Outer</DrawerV2Title>
                        <DrawerV2NestedRoot open>
                            <DrawerV2Portal>
                                <DrawerV2Content data-testid="nested">
                                    <DrawerV2Title>Inner</DrawerV2Title>
                                </DrawerV2Content>
                            </DrawerV2Portal>
                        </DrawerV2NestedRoot>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        )
        expect(screen.getByTestId('nested')).not.toHaveAttribute('class')
        expect(markup()).toMatchSnapshot()
    })

    it('forwards refs to every part that renders an element', () => {
        const refs = Array.from(
            { length: 9 },
            () => ({ current: null }) as { current: HTMLElement | null }
        )
        const ref = (index: number) => (element: HTMLElement | null) => {
            refs[index].current = element
        }

        render(
            <DrawerV2 open>
                <DrawerV2Trigger ref={ref(0)}>Open</DrawerV2Trigger>
                <DrawerV2Portal>
                    <DrawerV2Overlay ref={ref(1)} />
                    <DrawerV2Content ref={ref(2)}>
                        <DrawerV2Header ref={ref(3)}>
                            <DrawerV2Title ref={ref(4)}>T</DrawerV2Title>
                            <DrawerV2Description ref={ref(5)}>
                                D
                            </DrawerV2Description>
                        </DrawerV2Header>
                        <DrawerV2Body ref={ref(6)}>B</DrawerV2Body>
                        <DrawerV2Footer ref={ref(7)}>
                            <DrawerV2Close ref={ref(8)}>C</DrawerV2Close>
                        </DrawerV2Footer>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        )

        expect(refs.map((r) => r.current?.tagName)).toEqual([
            'BUTTON',
            'DIV',
            'DIV',
            'DIV',
            'H2',
            'P',
            'DIV',
            'DIV',
            'BUTTON',
        ])
    })

    it('reports close requests through onOpenChange', async () => {
        const onOpenChange = vi.fn()
        const { user } = render(
            <DrawerV2 open onOpenChange={onOpenChange}>
                <DrawerV2Portal>
                    <DrawerV2Content>
                        <DrawerV2Title>Title</DrawerV2Title>
                        <DrawerV2Close>Close</DrawerV2Close>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        )
        // Keyboard: vaul's pointer handlers need pointer capture and a computed
        // transform, which jsdom does not provide.
        screen.getByRole('button', { name: 'Close' }).focus()
        await user.keyboard('{Enter}')
        expect(onOpenChange).toHaveBeenCalledWith(false)
    })
})
