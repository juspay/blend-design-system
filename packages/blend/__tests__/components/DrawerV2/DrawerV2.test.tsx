import React from 'react'
import { afterEach, describe, it, expect } from 'vitest'
import { render, screen } from '../../test-utils'
import {
    DrawerV2,
    DrawerV2Body,
    DrawerV2Content,
    DrawerV2Description,
    DrawerV2Footer,
    DrawerV2Handle,
    DrawerV2Header,
    DrawerV2NestedRoot,
    DrawerV2Overlay,
    DrawerV2Portal,
    DrawerV2Title,
    DrawerV2Variant,
    getDrawerV2Tokens,
    type DrawerV2ContentProps,
    type DrawerV2RootProps,
} from '../../../lib/components/DrawerV2'
import { ThemeProvider } from '../../../lib/context'
import { getMenuV2Tokens } from '../../../lib/components/MenuV2/menuV2.tokens'
import { Theme } from '../../../lib/context/theme.enum'
import { getSlideDistanceStyle } from '../../../lib/components/DrawerV2/utils'
import FOUNDATION_THEME from '../../../lib/tokens/theme.token'

const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: width,
    })
}

const handle = () => document.querySelector('[data-vaul-handle]')

type Options = {
    root?: Partial<DrawerV2RootProps>
    content?: DrawerV2ContentProps
    provider?: Parameters<typeof render>[1]
}

const renderStyled = ({ root, content, provider }: Options = {}) =>
    render(
        <DrawerV2
            open
            variant={DrawerV2Variant.STYLED}
            {...(root as DrawerV2RootProps)}
        >
            <DrawerV2Portal>
                <DrawerV2Overlay data-testid="overlay" />
                <DrawerV2Content data-testid="content" {...content}>
                    <DrawerV2Header data-testid="header">
                        <DrawerV2Title>Title</DrawerV2Title>
                        <DrawerV2Description>Description</DrawerV2Description>
                    </DrawerV2Header>
                    <DrawerV2Body data-testid="body">Body</DrawerV2Body>
                    <DrawerV2Footer data-testid="footer">Footer</DrawerV2Footer>
                </DrawerV2Content>
            </DrawerV2Portal>
        </DrawerV2>,
        provider
    )

describe('DrawerV2 styled variant', () => {
    afterEach(() => setViewportWidth(1024))

    describe.each([Theme.LIGHT, Theme.DARK])('%s theme', (theme) => {
        it.each([
            ['sm', 375],
            ['lg', 1024],
        ] as const)('applies the %s tokens', (breakpoint, width) => {
            setViewportWidth(width)
            const tokens = getDrawerV2Tokens(FOUNDATION_THEME, theme)[
                breakpoint
            ]
            renderStyled({ provider: { providerProps: { theme } } })

            expect(screen.getByTestId('overlay')).toHaveStyle({
                position: 'fixed',
                backgroundColor: tokens.overlay.backgroundColor as string,
                zIndex: String(tokens.overlay.zIndex),
            })
            expect(screen.getByTestId('content')).toHaveStyle({
                position: 'fixed',
                backgroundColor: tokens.content.backgroundColor as string,
                borderRadius: tokens.content.borderRadius.bottom as string,
                bottom: tokens.content.offset.bottom as string,
                maxHeight: tokens.content.maxHeight as string,
            })
            expect(screen.getByText('Title')).toHaveStyle({
                color: tokens.header.title.color as string,
                lineHeight: `${tokens.header.title.lineHeight}px`,
            })
            for (const part of ['header', 'body', 'footer'] as const) {
                expect(screen.getByTestId(part)).toHaveStyle({
                    paddingTop: tokens[part].paddingTop as string,
                    paddingLeft: tokens[part].paddingLeft as string,
                })
            }
        })
    })

    it('uses different surfaces for light and dark', () => {
        const light = getDrawerV2Tokens(FOUNDATION_THEME, Theme.LIGHT)
        const dark = getDrawerV2Tokens(FOUNDATION_THEME, Theme.DARK)
        for (const breakpoint of ['sm', 'lg'] as const) {
            expect(dark[breakpoint].content.backgroundColor).not.toBe(
                light[breakpoint].content.backgroundColor
            )
            expect(dark[breakpoint].header.title.color).not.toBe(
                light[breakpoint].header.title.color
            )
        }
    })

    it.each(['top', 'bottom', 'left', 'right'] as const)(
        'pins the panel to the %s edge',
        (direction) => {
            renderStyled({ root: { direction } })
            const content = screen.getByTestId('content')
            const isVertical = direction === 'top' || direction === 'bottom'

            expect(content).toHaveAttribute(
                'data-vaul-drawer-direction',
                direction
            )
            expect(content).toHaveStyle({ [direction]: '0px' })
            expect(content).toHaveStyle(
                isVertical
                    ? { left: '0px', right: '0px', maxHeight: '85vh' }
                    : { top: '0px', bottom: '0px', width: '400px' }
            )
            expect(handle() !== null).toBe(isVertical)
        }
    )

    // vaul slides the panel by its own height, so a floating panel must add its
    // gap to the edge or a strip of it stays visible.
    it.each([
        ['sm', 375, '16px'],
        ['lg', 1024, '0px'],
    ])('slides fully off screen on %s', (_, width, gap) => {
        setViewportWidth(width as number)
        renderStyled()
        expect(
            screen
                .getByTestId('content')
                .style.getPropertyValue('--initial-transform')
        ).toBe(`calc(100% + ${gap})`)
    })

    it.each([
        ['40px', '40px'],
        [24, '24px'],
        [0, '0px'],
        ['0', '0px'],
        [undefined, '0px'],
    ])('turns the offset %s into a valid slide distance', (offset, gap) => {
        expect(getSlideDistanceStyle(offset)).toEqual({
            '--initial-transform': `calc(100% + ${gap})`,
        })
    })

    // Equal values let DOM order put a nested overlay above its parent's panel.
    // Below the menus, so that they are not hidden when opened in a drawer.
    it.each([Theme.LIGHT, Theme.DARK])(
        'stacks overlay and panel together, under Blend menus (%s)',
        (theme) => {
            const drawer = getDrawerV2Tokens(FOUNDATION_THEME, theme)
            const menu = getMenuV2Tokens(FOUNDATION_THEME, theme)
            for (const breakpoint of ['sm', 'lg'] as const) {
                const { overlay, content } = drawer[breakpoint]
                expect(content.zIndex).toBe(overlay.zIndex)
                // V1 Drawer's panel, which can open this one.
                expect(Number(content.zIndex)).toBeGreaterThanOrEqual(100)
                expect(Number(content.zIndex)).toBeLessThan(
                    Number(menu[breakpoint].zIndex)
                )
            }
        }
    )

    it('places the handle on the edge the user drags', () => {
        const { unmount } = renderStyled({ root: { direction: 'bottom' } })
        expect(screen.getByTestId('content').firstChild).toBe(handle())
        unmount()

        renderStyled({ root: { direction: 'top' } })
        expect(screen.getByTestId('content').lastChild).toBe(handle())
    })

    it('fills the drag axis when it has snap points', () => {
        renderStyled({ root: { snapPoints: [0.5, 1] } })
        expect(screen.getByTestId('content')).toHaveStyle({
            height: '100%',
            maxHeight: '97%',
        })
    })

    it('lets showHandle={false} replace the handle', () => {
        render(
            <DrawerV2 open variant={DrawerV2Variant.STYLED}>
                <DrawerV2Portal>
                    <DrawerV2Content showHandle={false}>
                        <DrawerV2Handle data-testid="own-handle" />
                        <DrawerV2Title>Title</DrawerV2Title>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        )
        expect(document.querySelectorAll('[data-vaul-handle]')).toHaveLength(1)
        expect(screen.getByTestId('own-handle')).toHaveStyle({ width: '48px' })
    })

    it('lets the consumer style win and keeps the className', () => {
        renderStyled({
            root: { direction: 'right' },
            content: {
                className: 'mine',
                style: { width: 480, backgroundColor: 'rgb(1, 2, 3)' },
            },
        })
        const content = screen.getByTestId('content')
        expect(content).toHaveClass('mine')
        expect(content).toHaveStyle({
            width: '480px',
            backgroundColor: 'rgb(1, 2, 3)',
        })
    })

    it('deep-merges DRAWERV2 overrides over the active theme', () => {
        const override = { content: { backgroundColor: 'rgb(9, 8, 7)' } }
        render(
            <ThemeProvider
                theme={Theme.DARK}
                componentTokens={{ DRAWERV2: { sm: override, lg: override } }}
            >
                <DrawerV2 open variant={DrawerV2Variant.STYLED}>
                    <DrawerV2Portal>
                        <DrawerV2Content data-testid="content">
                            <DrawerV2Title>Title</DrawerV2Title>
                        </DrawerV2Content>
                    </DrawerV2Portal>
                </DrawerV2>
            </ThemeProvider>
        )
        expect(screen.getByTestId('content')).toHaveStyle({
            backgroundColor: 'rgb(9, 8, 7)',
        })
        expect(screen.getByText('Title')).toHaveStyle({
            color: getDrawerV2Tokens(FOUNDATION_THEME, Theme.DARK).lg.header
                .title.color as string,
        })
    })

    it('keeps semantics and refs', () => {
        const content = React.createRef<HTMLDivElement>()
        renderStyled({ content: { ref: content } as DrawerV2ContentProps })
        expect(content.current).toBe(
            screen.getByRole('dialog', { name: 'Title' })
        )
        expect(screen.getByRole('heading', { name: 'Title' }).tagName).toBe(
            'H2'
        )
    })

    it('does not leak showHandle to the DOM', () => {
        render(
            <DrawerV2 open>
                <DrawerV2Portal>
                    <DrawerV2Content data-testid="content" showHandle>
                        <DrawerV2Title>Title</DrawerV2Title>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        )
        expect(screen.getByTestId('content')).not.toHaveAttribute('showhandle')
        expect(handle()).toBeNull()
    })

    describe('variant scope', () => {
        const nested = (Root: typeof DrawerV2, variant?: DrawerV2Variant) => (
            <DrawerV2 open variant={DrawerV2Variant.STYLED}>
                <DrawerV2Portal>
                    <DrawerV2Content>
                        <DrawerV2Title>Outer</DrawerV2Title>
                        <Root open variant={variant} direction="right">
                            <DrawerV2Portal>
                                <DrawerV2Content data-testid="inner">
                                    <DrawerV2Title>Inner</DrawerV2Title>
                                </DrawerV2Content>
                            </DrawerV2Portal>
                        </Root>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        )

        it('is inherited by a nested root, which keeps its own direction', () => {
            render(nested(DrawerV2NestedRoot))
            expect(screen.getByTestId('inner')).toHaveStyle({
                position: 'fixed',
                right: '0px',
                width: '400px',
            })
        })

        it('can be overridden on a nested root', () => {
            render(nested(DrawerV2NestedRoot, DrawerV2Variant.HEADLESS))
            expect(screen.getByTestId('inner')).not.toHaveAttribute('class')
        })

        // ModalV2's mobile sheet is a plain headless DrawerV2; opening it from
        // a styled drawer must not restyle it.
        it('does not reach an unrelated DrawerV2 rendered inside', () => {
            render(nested(DrawerV2))
            expect(screen.getByTestId('inner')).not.toHaveAttribute('class')
        })
    })
})
