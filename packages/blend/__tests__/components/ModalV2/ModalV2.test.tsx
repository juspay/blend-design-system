import React, { useState } from 'react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '../../test-utils'
import { axe, toHaveNoViolations } from 'jest-axe'
import { ModalV2 } from '../../../lib/components/ModalV2'
import { ButtonV2Type } from '../../../lib/components/ButtonV2'
import { getMenuV2Tokens } from '../../../lib/components/MenuV2/menuV2.tokens'
import { getPopoverV2Tokens } from '../../../lib/components/PopoverV2/popoverV2.token'
import { getModalV2Tokens } from '../../../lib/components/ModalV2/modalV2.tokens'
import FOUNDATION_THEME from '../../../lib/tokens/theme.token'
import { Theme } from '../../../lib/context/theme.enum'

expect.extend(toHaveNoViolations)

const setViewportWidth = (width: number) => {
    Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: width,
    })
    window.dispatchEvent(new Event('resize'))
}

describe('ModalV2', () => {
    afterEach(() => {
        setViewportWidth(1024)
    })

    describe('Rendering', () => {
        it('renders with title and subtitle', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Test Modal"
                    subtitle="Test subtitle"
                >
                    <p>Modal content</p>
                </ModalV2>
            )

            expect(screen.getByText('Test Modal')).toBeInTheDocument()
            expect(screen.getByText('Test subtitle')).toBeInTheDocument()
            expect(screen.getByText('Modal content')).toBeInTheDocument()
        })

        it('renders with only title (no subtitle)', () => {
            render(
                <ModalV2 isOpen={true} onClose={vi.fn()} title="Simple Modal">
                    <p>Content</p>
                </ModalV2>
            )

            expect(screen.getByText('Simple Modal')).toBeInTheDocument()
            expect(screen.getByText('Content')).toBeInTheDocument()
        })

        it('renders header slot without title', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    headerSlot={<span>Header action</span>}
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(screen.getByText('Header action')).toBeInTheDocument()
            expect(
                screen.getByRole('button', { name: 'Close modal' })
            ).toBeInTheDocument()
        })

        it('does not render when isOpen is false', () => {
            render(
                <ModalV2 isOpen={false} onClose={vi.fn()} title="Hidden Modal">
                    <p>Should not be visible</p>
                </ModalV2>
            )

            expect(screen.queryByText('Hidden Modal')).not.toBeInTheDocument()
        })

        it('renders close button by default', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Modal with Close"
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(
                screen.getByRole('button', { name: 'Close modal' })
            ).toBeInTheDocument()
        })

        it('does not render close button when showCloseButton is false', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Modal without Close"
                    showCloseButton={false}
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(
                screen.queryByRole('button', { name: 'Close modal' })
            ).not.toBeInTheDocument()
        })

        it('does not render generated header when showHeader is false', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Hidden Header"
                    showHeader={false}
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(screen.queryByText('Hidden Header')).not.toBeInTheDocument()
            expect(screen.getByRole('dialog')).toHaveAttribute(
                'aria-label',
                'Hidden Header'
            )
        })

        it('renders custom header and footer', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Custom Modal"
                    customHeader={<div>Custom header</div>}
                    customFooter={<div>Custom footer</div>}
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(screen.getByText('Custom header')).toBeInTheDocument()
            expect(screen.getByText('Custom footer')).toBeInTheDocument()
            expect(screen.queryByText('Custom Modal')).not.toBeInTheDocument()
        })

        it('keeps mobile dialog labelled when generated header is hidden', () => {
            setViewportWidth(500)

            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Mobile Hidden Header"
                    showHeader={false}
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(
                screen.getByRole('dialog', { name: 'Mobile Hidden Header' })
            ).toBeInTheDocument()
            expect(screen.getByText('Mobile Hidden Header')).toHaveStyle({
                position: 'absolute',
                clipPath: 'inset(50%)',
            })
        })

        // The library ships no Tailwind, so the sheet cannot rely on utility
        // classes for its position (#1888).
        it('positions the mobile sheet without utility classes', () => {
            setViewportWidth(390)

            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Mobile Sheet"
                    subtitle="Subtitle"
                >
                    <p>Content</p>
                </ModalV2>
            )

            const dialog = screen.getByRole('dialog')
            expect(dialog).toHaveStyle({
                position: 'fixed',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '85vh',
                overflow: 'hidden',
            })
            expect(dialog).not.toHaveAttribute('class')
            expect(dialog.style.getPropertyValue('--initial-transform')).toBe(
                'calc(100% + 16px)'
            )

            const overlay = document.querySelector('[data-vaul-overlay]')
            expect(overlay).toHaveStyle({ position: 'fixed' })
            expect(overlay).not.toHaveAttribute('class')

            expect(screen.getByRole('heading')).toHaveStyle({ margin: '0px' })
            expect(dialog.querySelector('hr')).toHaveStyle({ margin: '0px' })
        })

        // jsdom has no stacking, so pin the values that decide it.
        it('stacks the mobile sheet under Blend menus', () => {
            setViewportWidth(390)

            render(
                <ModalV2 isOpen={true} onClose={vi.fn()} title="Mobile Sheet">
                    <p>Content</p>
                </ModalV2>
            )

            const sheet = Number(screen.getByRole('dialog').style.zIndex)
            const backdrop = document.querySelector<HTMLElement>(
                '[data-vaul-overlay]'
            )
            expect(Number(backdrop?.style.zIndex)).toBe(sheet)
            // V1 Drawer's panel: a sheet opened from one must not go under it.
            expect(sheet).toBeGreaterThanOrEqual(100)
            for (const { zIndex } of [
                getMenuV2Tokens(FOUNDATION_THEME).sm,
                getPopoverV2Tokens(FOUNDATION_THEME).sm,
            ]) {
                expect(sheet).toBeLessThan(Number(zIndex))
            }
        })

        it('passes data and aria attributes to mobile dialog content', () => {
            setViewportWidth(500)

            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Mobile Attributes"
                    data-testid="mobile-modal-content"
                    aria-label="Custom mobile dialog"
                >
                    <p>Content</p>
                </ModalV2>
            )

            const dialog = screen.getByTestId('mobile-modal-content')
            expect(dialog).toHaveAttribute('role', 'dialog')
            expect(dialog).toHaveAttribute('aria-label', 'Custom mobile dialog')
        })

        it('passes data and aria attributes to desktop dialog content', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Desktop Attributes"
                    data-testid="desktop-modal-content"
                    aria-label="Custom desktop dialog"
                >
                    <p>Content</p>
                </ModalV2>
            )

            const dialog = screen.getByTestId('desktop-modal-content')
            expect(dialog).toHaveAttribute('role', 'dialog')
            expect(dialog).toHaveAttribute(
                'aria-label',
                'Custom desktop dialog'
            )
        })
    })

    describe('Actions', () => {
        it('renders primary and secondary action buttons', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Action Modal"
                    primaryAction={{
                        text: 'Confirm',
                        onClick: vi.fn(),
                        buttonType: ButtonV2Type.PRIMARY,
                    }}
                    secondaryAction={{
                        text: 'Cancel',
                        onClick: vi.fn(),
                        buttonType: ButtonV2Type.SECONDARY,
                    }}
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(
                screen.getByRole('button', { name: 'Confirm' })
            ).toBeInTheDocument()
            expect(
                screen.getByRole('button', { name: 'Cancel' })
            ).toBeInTheDocument()
        })

        it('calls onClose when close button is clicked', async () => {
            const onClose = vi.fn()
            const { user } = render(
                <ModalV2 isOpen={true} onClose={onClose} title="Closable Modal">
                    <p>Content</p>
                </ModalV2>
            )

            const closeButton = screen.getByRole('button', {
                name: 'Close modal',
            })
            await user.click(closeButton)

            expect(onClose).toHaveBeenCalled()
        })

        it('calls primaryAction.onClick when primary button is clicked', async () => {
            const onPrimaryClick = vi.fn()
            const { user } = render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Action Modal"
                    primaryAction={{
                        text: 'Save',
                        onClick: onPrimaryClick,
                        buttonType: ButtonV2Type.PRIMARY,
                    }}
                >
                    <p>Content</p>
                </ModalV2>
            )

            const primaryButton = screen.getByRole('button', { name: 'Save' })
            await user.click(primaryButton)

            expect(onPrimaryClick).toHaveBeenCalled()
        })

        it('calls secondaryAction.onClick when secondary button is clicked', async () => {
            const onSecondaryClick = vi.fn()
            const { user } = render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Action Modal"
                    primaryAction={{
                        text: 'Save',
                        onClick: vi.fn(),
                        buttonType: ButtonV2Type.PRIMARY,
                    }}
                    secondaryAction={{
                        text: 'Cancel',
                        onClick: onSecondaryClick,
                        buttonType: ButtonV2Type.SECONDARY,
                    }}
                >
                    <p>Content</p>
                </ModalV2>
            )

            const secondaryButton = screen.getByRole('button', {
                name: 'Cancel',
            })
            await user.click(secondaryButton)

            expect(onSecondaryClick).toHaveBeenCalled()
        })

        it('renders disabled primary button when disabled is true', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Disabled Modal"
                    primaryAction={{
                        text: 'Submit',
                        onClick: vi.fn(),
                        buttonType: ButtonV2Type.PRIMARY,
                        disabled: true,
                    }}
                >
                    <p>Content</p>
                </ModalV2>
            )

            const primaryButton = screen.getByRole('button', { name: 'Submit' })
            expect(primaryButton).toBeDisabled()
        })

        it('does not render footer actions when showFooter is false', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="No Footer Modal"
                    showFooter={false}
                    primaryAction={{
                        text: 'Submit',
                        onClick: vi.fn(),
                        buttonType: ButtonV2Type.PRIMARY,
                    }}
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(
                screen.queryByRole('button', { name: 'Submit' })
            ).not.toBeInTheDocument()
        })
    })

    describe('Skeleton', () => {
        it('keeps body content when body skeleton is not enabled', () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Loading Modal"
                    skeleton={{ show: true }}
                >
                    <p>Body content</p>
                </ModalV2>
            )

            expect(screen.getByText('Body content')).toBeInTheDocument()
        })
    })

    describe('Accessibility', () => {
        it('has correct ARIA attributes on dialog', async () => {
            render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Accessible Modal"
                    subtitle="With subtitle"
                >
                    <p>Content</p>
                </ModalV2>
            )

            const dialog = await waitFor(() => {
                const el = screen.getByRole('dialog')
                expect(el).toBeInTheDocument()
                return el
            })

            expect(dialog).toHaveAttribute('aria-modal', 'true')
            expect(dialog).toHaveAttribute('aria-labelledby')
            expect(dialog).toHaveAttribute('aria-describedby')
        })

        it('modal dialog is focusable', async () => {
            const { user } = render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Focusable Modal"
                    showCloseButton={false}
                >
                    <button>Inside button</button>
                </ModalV2>
            )

            const insideButton = screen.getByRole('button', {
                name: 'Inside button',
            })
            await user.tab()

            expect(document.activeElement).toBe(insideButton)
        })

        it('meets WCAG standards for basic modal (axe-core)', async () => {
            const TestComponent = () => {
                const [isOpen, setIsOpen] = useState(true)

                return (
                    <>
                        <button onClick={() => setIsOpen(true)}>
                            Open Modal
                        </button>
                        <ModalV2
                            isOpen={isOpen}
                            onClose={() => setIsOpen(false)}
                            title="Test Modal"
                            subtitle="Test subtitle"
                            primaryAction={{
                                text: 'Save',
                                onClick: () => setIsOpen(false),
                                buttonType: ButtonV2Type.PRIMARY,
                            }}
                            secondaryAction={{
                                text: 'Cancel',
                                onClick: () => setIsOpen(false),
                                buttonType: ButtonV2Type.SECONDARY,
                            }}
                        >
                            <p>Modal content</p>
                        </ModalV2>
                    </>
                )
            }

            const { container } = render(<TestComponent />)

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument()
            })

            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards for modal without subtitle', async () => {
            const TestComponent = () => {
                const [isOpen, setIsOpen] = useState(true)

                return (
                    <ModalV2
                        isOpen={isOpen}
                        onClose={() => setIsOpen(false)}
                        title="Modal Title"
                        primaryAction={{
                            text: 'OK',
                            onClick: () => setIsOpen(false),
                            buttonType: ButtonV2Type.PRIMARY,
                        }}
                    >
                        <p>Content</p>
                    </ModalV2>
                )
            }

            const { container } = render(<TestComponent />)

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument()
            })

            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards for modal without actions', async () => {
            const TestComponent = () => {
                const [isOpen, setIsOpen] = useState(true)

                return (
                    <ModalV2
                        isOpen={isOpen}
                        onClose={() => setIsOpen(false)}
                        title="Information Modal"
                    >
                        <p>This modal has no action buttons</p>
                    </ModalV2>
                )
            }

            const { container } = render(<TestComponent />)

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument()
            })

            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards for danger action modal', async () => {
            const TestComponent = () => {
                const [isOpen, setIsOpen] = useState(true)

                return (
                    <ModalV2
                        isOpen={isOpen}
                        onClose={() => setIsOpen(false)}
                        title="Delete Item"
                        subtitle="This action cannot be undone"
                        primaryAction={{
                            text: 'Delete',
                            onClick: () => setIsOpen(false),
                            buttonType: ButtonV2Type.DANGER,
                        }}
                        secondaryAction={{
                            text: 'Cancel',
                            onClick: () => setIsOpen(false),
                            buttonType: ButtonV2Type.SECONDARY,
                        }}
                    >
                        <p>Are you sure you want to delete this item?</p>
                    </ModalV2>
                )
            }

            const { container } = render(<TestComponent />)

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument()
            })

            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })
    })

    describe('Keyboard Navigation', () => {
        it('supports Tab navigation between buttons', async () => {
            const { user } = render(
                <ModalV2
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Keyboard Navigation"
                    primaryAction={{
                        text: 'Save',
                        onClick: vi.fn(),
                        buttonType: ButtonV2Type.PRIMARY,
                    }}
                    secondaryAction={{
                        text: 'Cancel',
                        onClick: vi.fn(),
                        buttonType: ButtonV2Type.SECONDARY,
                    }}
                >
                    <p>Content</p>
                </ModalV2>
            )

            const closeButton = screen.getByRole('button', {
                name: 'Close modal',
            })
            const cancelButton = screen.getByRole('button', { name: 'Cancel' })
            const saveButton = screen.getByRole('button', { name: 'Save' })

            // Focus starts on the close button when the dialog opens
            await waitFor(() => {
                expect(closeButton).toHaveFocus()
            })

            // Tab cycles through the dialog buttons...
            await user.tab()
            expect(document.activeElement).toBe(cancelButton)

            await user.tab()
            expect(document.activeElement).toBe(saveButton)

            // ...and wraps back to the first focusable
            await user.tab()
            expect(document.activeElement).toBe(closeButton)
        })

        it('calls onClose when Escape key is pressed', async () => {
            const onClose = vi.fn()
            const { user } = render(
                <ModalV2 isOpen={true} onClose={onClose} title="Escape Test">
                    <p>Content</p>
                </ModalV2>
            )

            // Press Escape key
            await user.keyboard('{Escape}')

            expect(onClose).toHaveBeenCalled()
        })
    })

    describe('Ref Forwarding', () => {
        it('forwards ref to the desktop modal dialog element', () => {
            const ref = React.createRef<HTMLDivElement>()

            render(
                <ModalV2
                    ref={ref}
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Ref Test"
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(ref.current).toBeInstanceOf(HTMLDivElement)
            expect(ref.current?.getAttribute('role')).toBe('dialog')
        })

        it('forwards ref to the mobile drawer dialog element', () => {
            setViewportWidth(500)
            const ref = React.createRef<HTMLDivElement>()

            render(
                <ModalV2
                    ref={ref}
                    isOpen={true}
                    onClose={vi.fn()}
                    title="Mobile Ref Test"
                >
                    <p>Content</p>
                </ModalV2>
            )

            expect(ref.current).toBeInstanceOf(HTMLDivElement)
            expect(ref.current?.getAttribute('role')).toBe('dialog')
            expect(ref.current).toHaveTextContent('Mobile Ref Test')
        })
    })

    describe('overlay.backdropFilter token (#1701)', () => {
        // Opt-in frosted backdrop. Defaulting to 'none' keeps every existing
        // modal visually identical — the value is only non-'none' when a
        // consumer overrides the token.
        it.each([Theme.LIGHT, Theme.DARK])(
            'defaults to "none" across both breakpoints in the %s theme',
            (theme) => {
                const tokens = getModalV2Tokens(FOUNDATION_THEME, theme)
                expect(tokens.sm.overlay.backdropFilter).toBe('none')
                expect(tokens.lg.overlay.backdropFilter).toBe('none')
            }
        )
    })
})
