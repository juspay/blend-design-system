import { useState } from 'react'
import { describe, it, expect } from 'vitest'
import { axe } from 'jest-axe'
import {
    createEvent,
    fireEvent,
    render,
    screen,
    waitFor,
} from '../../test-utils'
import {
    DrawerV2,
    DrawerV2Body,
    DrawerV2Close,
    DrawerV2Content,
    DrawerV2Description,
    DrawerV2Footer,
    DrawerV2Header,
    DrawerV2Overlay,
    DrawerV2Portal,
    DrawerV2Title,
    DrawerV2Trigger,
    DrawerV2Variant,
} from '../../../lib/components/DrawerV2'

const Example = ({
    variant,
    dismissible,
}: {
    variant: DrawerV2Variant
    dismissible?: boolean
}) => {
    const [open, setOpen] = useState(false)
    return (
        <>
            <DrawerV2
                open={open}
                onOpenChange={setOpen}
                variant={variant}
                dismissible={dismissible}
            >
                <DrawerV2Trigger>Open</DrawerV2Trigger>
                <DrawerV2Portal>
                    <DrawerV2Overlay />
                    <DrawerV2Content>
                        <DrawerV2Header>
                            <DrawerV2Title>Edit profile</DrawerV2Title>
                            <DrawerV2Description>
                                Update your details
                            </DrawerV2Description>
                        </DrawerV2Header>
                        <DrawerV2Body>
                            <button type="button">First</button>
                        </DrawerV2Body>
                        <DrawerV2Footer>
                            <DrawerV2Close>Last</DrawerV2Close>
                        </DrawerV2Footer>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
            <button type="button">Outside</button>
        </>
    )
}

const openWithKeyboard = async (
    user: ReturnType<typeof render>['user'],
    trigger: HTMLElement
) => {
    trigger.focus()
    await user.keyboard('{Enter}')
    return screen.findByRole('dialog')
}

/** jsdom never runs the exit animation that Radix waits for before unmounting. */
const endAnimation = (element: HTMLElement) => {
    const event = createEvent.animationEnd(element)
    Object.defineProperty(event, 'animationName', {
        value: getComputedStyle(element).animationName,
    })
    fireEvent(element, event)
}

describe.each([DrawerV2Variant.HEADLESS, DrawerV2Variant.STYLED])(
    'DrawerV2 Accessibility (%s)',
    (variant) => {
        it('has no axe violations while open', async () => {
            const { user } = render(<Example variant={variant} />)
            const dialog = await openWithKeyboard(
                user,
                screen.getByRole('button', { name: 'Open' })
            )
            expect(await axe(dialog)).toHaveNoViolations()
        })

        it('is named and described by its title and description', async () => {
            const { user } = render(<Example variant={variant} />)
            const dialog = await openWithKeyboard(
                user,
                screen.getByRole('button', { name: 'Open' })
            )
            expect(dialog).toHaveAccessibleName('Edit profile')
            expect(dialog).toHaveAccessibleDescription('Update your details')
        })

        it('keeps Tab inside the drawer', async () => {
            const { user } = render(<Example variant={variant} />)
            const dialog = await openWithKeyboard(
                user,
                screen.getByRole('button', { name: 'Open' })
            )
            screen.getByRole('button', { name: 'First' }).focus()
            for (let i = 0; i < 4; i++) {
                await user.tab()
                expect(dialog).toContainElement(
                    document.activeElement as HTMLElement
                )
            }
        })

        it('closes on Escape and returns focus to the trigger', async () => {
            const { user } = render(<Example variant={variant} />)
            const trigger = screen.getByRole('button', { name: 'Open' })
            const dialog = await openWithKeyboard(user, trigger)
            screen.getByRole('button', { name: 'First' }).focus()
            await user.keyboard('{Escape}')
            expect(dialog).toHaveAttribute('data-state', 'closed')

            endAnimation(dialog)
            expect(dialog).not.toBeInTheDocument()
            await waitFor(() => expect(trigger).toHaveFocus())
        })

        it('ignores Escape when it is not dismissible', async () => {
            const { user } = render(
                <Example variant={variant} dismissible={false} />
            )
            const dialog = await openWithKeyboard(
                user,
                screen.getByRole('button', { name: 'Open' })
            )
            await user.keyboard('{Escape}')
            expect(dialog).toHaveAttribute('data-state', 'open')
        })
    }
)
