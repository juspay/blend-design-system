import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '../../test-utils'
import { axe } from 'jest-axe'
import { Search, Filter } from 'lucide-react'
import SearchInputV2 from '../../../lib/components/InputsV2/SearchInputV2/SearchInputV2'

const noop = (): void => {}

describe('SearchInputV2 Accessibility', () => {
    describe('WCAG 2.1/2.2 Compliance (Level A, AA) — axe-core', () => {
        it('meets WCAG standards for default field with aria-label (axe-core validation)', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Site search"
                    value=""
                    onChange={noop}
                    placeholder="Search…"
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards with left icon slot', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Search products"
                    value=""
                    onChange={noop}
                    placeholder="Search…"
                    leftSlot={<Search size={16} aria-hidden />}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards with left and right slots', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Search with filter"
                    value=""
                    onChange={noop}
                    placeholder="Search…"
                    leftSlot={<Search size={16} aria-hidden />}
                    rightSlot={<Filter size={16} aria-hidden />}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards when disabled (2.1.1 Keyboard, 4.1.2 Name Role Value)', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Disabled search"
                    value="read-only"
                    onChange={noop}
                    disabled
                    leftSlot={<Search size={16} aria-hidden />}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards with error styling (3.3.1 Error Identification)', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Search with error"
                    error
                    value="bad"
                    onChange={noop}
                    leftSlot={<Search size={16} aria-hidden />}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards with non-empty value', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Search query"
                    value="q"
                    onChange={noop}
                    leftSlot={<Search size={16} aria-hidden />}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards with built-in clear (filled value, left slot)', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Clearable search"
                    value="query"
                    onChange={noop}
                    allowClear
                    leftSlot={<Search size={16} aria-hidden />}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards with allowClear false and non-empty value', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="No clear affordance"
                    value="locked"
                    onChange={noop}
                    allowClear={false}
                    leftSlot={<Search size={16} aria-hidden />}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })

        it('meets WCAG standards with autocomplete', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Address search"
                    name="address"
                    autoComplete="street-address"
                    value=""
                    onChange={noop}
                />
            )
            const results = await axe(container)
            expect(results).toHaveNoViolations()
        })
    })

    describe('WCAG 3.3.2 Labels or Instructions (Level A)', () => {
        it('exposes an accessible name via aria-label', () => {
            render(
                <SearchInputV2
                    aria-label="Product catalog search"
                    value=""
                    onChange={noop}
                    placeholder="Keywords"
                />
            )
            expect(
                screen.getByRole('searchbox', {
                    name: /product catalog search/i,
                })
            ).toBeInTheDocument()
        })
    })

    describe('WCAG 3.3.1 Error Identification (Level A)', () => {
        it('sets aria-invalid when error is true', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    error
                    value=""
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toHaveAttribute(
                'aria-invalid',
                'true'
            )
        })

        it('sets aria-invalid false when not in error', () => {
            render(
                <SearchInputV2 aria-label="Search" value="" onChange={noop} />
            )
            expect(screen.getByRole('searchbox')).toHaveAttribute(
                'aria-invalid',
                'false'
            )
        })
    })

    describe('Error and hint messages (WCAG 3.3.1, 1.3.1)', () => {
        it('renders no footer and no description by default', () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Search"
                    error
                    value=""
                    onChange={noop}
                />
            )
            expect(container.childElementCount).toBe(1)
            expect(
                container.querySelector('[data-element="search-input-footer"]')
            ).toBeNull()
            expect(screen.getByRole('searchbox')).not.toHaveAttribute(
                'aria-describedby'
            )
        })

        it('shows the error message and links it to the input', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    error
                    errorMessage="Enter at least 3 characters"
                    value="ab"
                    onChange={noop}
                />
            )
            const input = screen.getByRole('searchbox')
            const alert = screen.getByRole('alert')
            expect(alert).toHaveTextContent('Enter at least 3 characters')
            expect(alert).not.toHaveAttribute('aria-live')
            expect(input).toHaveAttribute('aria-describedby', alert.id)
            expect(input).toHaveAccessibleDescription(
                'Enter at least 3 characters'
            )
        })

        it('does not show an error message while error is false', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    errorMessage="Enter at least 3 characters"
                    value=""
                    onChange={noop}
                />
            )
            expect(screen.queryByRole('alert')).toBeNull()
            expect(screen.getByRole('searchbox')).not.toHaveAttribute(
                'aria-describedby'
            )
        })

        it('shows the hint text and links it to the input', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    hintText="Search by order ID"
                    value=""
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toHaveAccessibleDescription(
                'Search by order ID'
            )
        })

        it('replaces the hint with the error message and describes only what is shown', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    error
                    errorMessage="No matches"
                    hintText="Search by order ID"
                    value="x"
                    onChange={noop}
                />
            )
            expect(screen.queryByText('Search by order ID')).toBeNull()
            expect(screen.getByRole('searchbox')).toHaveAccessibleDescription(
                'No matches'
            )
        })

        it('keeps the hint when error has no message', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    error
                    hintText="Search by order ID"
                    value="x"
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toHaveAccessibleDescription(
                'Search by order ID'
            )
        })

        it('styles a hint kept during an error as a hint, not as the error', () => {
            const props = {
                'aria-label': 'Search',
                hintText: 'Search by order ID',
                value: 'x',
                onChange: noop,
            }
            const { rerender } = render(<SearchInputV2 {...props} />)
            const neutral = getComputedStyle(
                screen.getByText('Search by order ID')
            ).color
            rerender(<SearchInputV2 {...props} error />)
            expect(
                getComputedStyle(screen.getByText('Search by order ID')).color
            ).toBe(neutral)
        })

        it('occupies one slot in a row layout, with the message under the field', () => {
            render(
                <div data-testid="toolbar" style={{ display: 'flex' }}>
                    <SearchInputV2
                        aria-label="Search"
                        error
                        errorMessage="No matches"
                        value="x"
                        onChange={noop}
                    />
                    <button type="button">Filter</button>
                </div>
            )
            const toolbar = screen.getByTestId('toolbar')
            expect(toolbar.childElementCount).toBe(2)
            expect(toolbar.firstElementChild).toContainElement(
                screen.getByRole('searchbox')
            )
            expect(toolbar.firstElementChild).toContainElement(
                screen.getByRole('alert')
            )
            // The slots are positioned against the field, so the message
            // must stay outside it.
            expect(
                toolbar.querySelector('[data-searchinput]')
            ).not.toContainElement(screen.getByRole('alert'))
        })

        it('merges a consumer aria-describedby with its own ids', () => {
            render(
                <>
                    <span id="external-help">Results update as you type</span>
                    <SearchInputV2
                        aria-label="Search"
                        aria-describedby="external-help"
                        error
                        errorMessage="No matches"
                        value="x"
                        onChange={noop}
                    />
                </>
            )
            const input = screen.getByRole('searchbox')
            expect(input.getAttribute('aria-describedby')).toBe(
                `external-help ${screen.getByRole('alert').id}`
            )
            expect(input).toHaveAccessibleDescription(
                'Results update as you type No matches'
            )
        })

        it('keeps a consumer aria-describedby when no message is shown', () => {
            render(
                <>
                    <span id="external-help">Results update as you type</span>
                    <SearchInputV2
                        aria-label="Search"
                        aria-describedby="external-help"
                        value=""
                        onChange={noop}
                    />
                </>
            )
            expect(screen.getByRole('searchbox')).toHaveAttribute(
                'aria-describedby',
                'external-help'
            )
        })

        it('derives message ids from the id prop', () => {
            render(
                <SearchInputV2
                    id="order-search"
                    aria-label="Search"
                    error
                    errorMessage="No matches"
                    value="x"
                    onChange={noop}
                />
            )
            expect(screen.getByRole('alert')).toHaveAttribute(
                'id',
                'order-search-error'
            )
        })

        it('keeps the same input mounted and focused when an error appears', async () => {
            const { user, rerender } = render(
                <SearchInputV2 aria-label="Search" value="" onChange={noop} />
            )
            const input = screen.getByRole('searchbox')
            await user.click(input)
            rerender(
                <SearchInputV2
                    aria-label="Search"
                    error
                    errorMessage="No matches"
                    value=""
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toBe(input)
            expect(input).toHaveFocus()
        })

        it('does not forward errorMessage or hintText as DOM attributes', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    error
                    errorMessage="No matches"
                    hintText="Hint"
                    value=""
                    onChange={noop}
                />
            )
            const input = screen.getByRole('searchbox')
            expect(input).not.toHaveAttribute('errorMessage')
            expect(input).not.toHaveAttribute('errormessage')
            expect(input).not.toHaveAttribute('hintText')
            expect(input).not.toHaveAttribute('hinttext')
        })

        it('has no axe violations with an error message', async () => {
            const { container } = render(
                <SearchInputV2
                    aria-label="Search"
                    error
                    errorMessage="No matches"
                    value="x"
                    onChange={noop}
                />
            )
            expect(await axe(container)).toHaveNoViolations()
        })
    })

    describe('Default accessible name (WCAG 4.1.2)', () => {
        it('names the searchbox by default, independent of the placeholder', () => {
            render(
                <SearchInputV2 value="" onChange={noop} placeholder="Find…" />
            )
            expect(
                screen.getByRole('searchbox', { name: 'Search' })
            ).toBeInTheDocument()
        })

        it('lets a consumer aria-label replace the default', () => {
            render(
                <SearchInputV2
                    aria-label="Search orders"
                    value=""
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toHaveAttribute(
                'aria-label',
                'Search orders'
            )
        })

        it('does not add a default name when aria-labelledby is given', () => {
            render(
                <>
                    <span id="search-heading">Orders</span>
                    <SearchInputV2
                        aria-labelledby="search-heading"
                        value=""
                        onChange={noop}
                    />
                </>
            )
            expect(
                screen.getByRole('searchbox', { name: 'Orders' })
            ).not.toHaveAttribute('aria-label')
        })

        it('does not override a visible <label> linked with htmlFor', () => {
            render(
                <>
                    <label htmlFor="customer-search">Find a customer</label>
                    <SearchInputV2
                        id="customer-search"
                        value=""
                        onChange={noop}
                    />
                </>
            )
            expect(
                screen.getByRole('searchbox', { name: 'Find a customer' })
            ).not.toHaveAttribute('aria-label')
        })

        it('yields to a <label> that is associated after mount, and returns when it is removed', () => {
            const Field = ({ labelled }: { labelled: boolean }) => (
                <>
                    {labelled && (
                        <label htmlFor="late-search">Find a customer</label>
                    )}
                    <SearchInputV2 id="late-search" value="" onChange={noop} />
                </>
            )
            const { rerender } = render(<Field labelled={false} />)
            const input = screen.getByRole('searchbox')
            expect(input).toHaveAccessibleName('Search')

            rerender(<Field labelled />)
            expect(input).not.toHaveAttribute('aria-label')
            expect(input).toHaveAccessibleName('Find a customer')

            rerender(<Field labelled={false} />)
            expect(input).toHaveAccessibleName('Search')
        })

        it('does not override a wrapping <label>', () => {
            render(
                <label>
                    Find a product
                    <SearchInputV2 value="" onChange={noop} />
                </label>
            )
            expect(
                screen.getByRole('searchbox', { name: /find a product/i })
            ).not.toHaveAttribute('aria-label')
        })
    })

    describe('WCAG 3.3.7 Redundant Entry (Level A - WCAG 2.2)', () => {
        it('supports autocomplete on the input', () => {
            render(
                <SearchInputV2
                    aria-label="Street"
                    autoComplete="street-address"
                    value=""
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toHaveAttribute(
                'autocomplete',
                'street-address'
            )
        })
    })

    describe('WCAG 1.3.5 Identify Input Purpose (Level AA - WCAG 2.1)', () => {
        it('supports name attribute for input purpose', () => {
            render(
                <SearchInputV2
                    aria-label="Query"
                    name="q"
                    value=""
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toHaveAttribute('name', 'q')
        })
    })

    describe('WCAG 2.1.1 Keyboard (Level A)', () => {
        it('is focusable on the searchbox', () => {
            render(
                <SearchInputV2 aria-label="Search" value="" onChange={noop} />
            )
            const input = screen.getByRole('searchbox')
            act(() => {
                input.focus()
            })
            expect(document.activeElement).toBe(input)
        })

        it('accepts keyboard input in the searchbox', async () => {
            const handleChange = vi.fn()
            const { user } = render(
                <SearchInputV2
                    aria-label="Search"
                    value=""
                    onChange={handleChange}
                />
            )
            const input = screen.getByRole('searchbox')
            await user.type(input, 'x')
            expect(handleChange).toHaveBeenCalled()
        })

        it('does not accept input when disabled', async () => {
            const handleChange = vi.fn()
            const { user } = render(
                <SearchInputV2
                    aria-label="Search"
                    value=""
                    onChange={handleChange}
                    disabled
                />
            )
            const input = screen.getByRole('searchbox')
            await user.type(input, 'x')
            expect(handleChange).not.toHaveBeenCalled()
        })
    })

    describe('WCAG 2.4.7 Focus Visible (Level AA)', () => {
        it('moves focus to the searchbox when focused programmatically', () => {
            render(
                <SearchInputV2 aria-label="Search" value="" onChange={noop} />
            )
            const input = screen.getByRole('searchbox')
            act(() => {
                input.focus()
            })
            expect(document.activeElement).toBe(input)
        })
    })

    describe('WCAG 2.4.3 Focus Order (Level A)', () => {
        it('tabs through multiple search fields in DOM order', async () => {
            const { user } = render(
                <form>
                    <SearchInputV2
                        aria-label="First search"
                        value=""
                        onChange={noop}
                    />
                    <SearchInputV2
                        aria-label="Second search"
                        value=""
                        onChange={noop}
                    />
                </form>
            )
            const first = screen.getByRole('searchbox', {
                name: /first search/i,
            })
            const second = screen.getByRole('searchbox', {
                name: /second search/i,
            })
            await user.tab()
            expect(document.activeElement).toBe(first)
            await user.tab()
            expect(document.activeElement).toBe(second)
        })
    })

    describe('WCAG 4.1.2 Name, Role, Value (Level A)', () => {
        it('exposes role searchbox', () => {
            render(
                <SearchInputV2 aria-label="Search" value="" onChange={noop} />
            )
            expect(screen.getByRole('searchbox')).toBeInTheDocument()
        })

        it('exposes disabled state when disabled is set', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    disabled
                    value="x"
                    onChange={noop}
                />
            )
            expect(screen.getByRole('searchbox')).toBeDisabled()
        })

        it('exposes built-in clear as a button with an accessible name when value is present', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    value="text"
                    onChange={noop}
                    allowClear
                    leftSlot={<Search size={16} aria-hidden />}
                />
            )
            expect(
                screen.getByRole('button', { name: 'Clear search' })
            ).toBeInTheDocument()
        })

        it('does not expose the built-in clear button when a custom rightSlot is provided', () => {
            render(
                <SearchInputV2
                    aria-label="Search"
                    value="text"
                    onChange={noop}
                    allowClear
                    rightSlot={<Filter size={16} aria-hidden />}
                />
            )
            expect(
                screen.queryByRole('button', { name: 'Clear search' })
            ).toBeNull()
        })
    })

    describe('Data attributes', () => {
        it('sets data-searchinput from placeholder and data-status', () => {
            const { rerender } = render(
                <SearchInputV2
                    aria-label="Search"
                    placeholder="Find"
                    value=""
                    onChange={noop}
                />
            )
            expect(
                document.querySelector('[data-searchinput="Find"]')
            ).toBeInTheDocument()
            expect(
                document.querySelector('[data-status="enabled"]')
            ).toBeInTheDocument()

            rerender(
                <SearchInputV2
                    aria-label="Search"
                    placeholder="Find"
                    value=""
                    onChange={noop}
                    disabled
                />
            )
            expect(
                document.querySelector('[data-status="disabled"]')
            ).toBeInTheDocument()
        })
    })
})
