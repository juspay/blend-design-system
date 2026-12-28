import type { Meta, StoryObj } from '@storybook/react'
import React, { useState } from 'react'

import {
    getA11yConfig,
    CHROMATIC_CONFIG,
} from '../../../../.storybook/a11y.config'
import {
    ButtonV2,
    ButtonV2Type,
} from '../../../../../../packages/blend/lib/components/ButtonV2'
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
    DrawerV2Variant,
    type DrawerV2Direction,
} from '../../../../../../packages/blend/lib/components/DrawerV2'

type StoryArgs = {
    direction: DrawerV2Direction
    showHandle: boolean
    dismissible: boolean
}

const meta: Meta<StoryArgs> = {
    title: 'Components/Drawer/DrawerV2',
    parameters: {
        layout: 'centered',
        a11y: getA11yConfig('content'),
        chromatic: CHROMATIC_CONFIG,
        docs: {
            description: {
                component: `
A panel that slides in from a screen edge, built on vaul.

- \`variant={DrawerV2Variant.STYLED}\` styles every part from the \`DRAWERV2\` tokens, in light and dark.
- \`DrawerV2Variant.HEADLESS\` (the default) adds no styling, so you style each part yourself.
                `,
            },
        },
    },
    tags: ['autodocs'],
    argTypes: {
        direction: {
            control: 'select',
            options: ['top', 'bottom', 'left', 'right'],
        },
        showHandle: { control: 'boolean' },
        dismissible: { control: 'boolean' },
    },
    args: { direction: 'right', showHandle: true, dismissible: true },
}

export default meta
type Story = StoryObj<StoryArgs>

const Parts = ({ showHandle }: { showHandle?: boolean }) => (
    <DrawerV2Portal>
        <DrawerV2Overlay />
        <DrawerV2Content showHandle={showHandle}>
            <DrawerV2Header>
                <DrawerV2Title>Edit profile</DrawerV2Title>
                <DrawerV2Description>Update your details.</DrawerV2Description>
            </DrawerV2Header>
            <DrawerV2Body>Drawer content goes here.</DrawerV2Body>
            <DrawerV2Footer>
                <DrawerV2Close asChild>
                    <ButtonV2
                        text="Cancel"
                        buttonType={ButtonV2Type.SECONDARY}
                    />
                </DrawerV2Close>
                <ButtonV2 text="Save" buttonType={ButtonV2Type.PRIMARY} />
            </DrawerV2Footer>
        </DrawerV2Content>
    </DrawerV2Portal>
)

const StyledDrawer = ({ direction, showHandle, dismissible }: StoryArgs) => {
    const [open, setOpen] = useState(false)
    return (
        <DrawerV2
            open={open}
            onOpenChange={setOpen}
            direction={direction}
            dismissible={dismissible}
            variant={DrawerV2Variant.STYLED}
        >
            <DrawerV2Trigger asChild>
                <ButtonV2 text="Open drawer" />
            </DrawerV2Trigger>
            <Parts showHandle={showHandle} />
        </DrawerV2>
    )
}

export const Styled: Story = {
    render: (args) => <StyledDrawer {...args} />,
}

export const BottomSheet: Story = {
    args: { direction: 'bottom' },
    render: (args) => <StyledDrawer {...args} />,
}

export const Nested: Story = {
    render: ({ direction, dismissible }) => (
        <DrawerV2
            direction={direction}
            dismissible={dismissible}
            variant={DrawerV2Variant.STYLED}
        >
            <DrawerV2Trigger asChild>
                <ButtonV2 text="Open drawer" />
            </DrawerV2Trigger>
            <DrawerV2Portal>
                <DrawerV2Overlay />
                <DrawerV2Content>
                    <DrawerV2Header>
                        <DrawerV2Title>Edit profile</DrawerV2Title>
                        <DrawerV2Description>
                            Opening the nested drawer dims this one.
                        </DrawerV2Description>
                    </DrawerV2Header>
                    <DrawerV2Body>
                        <DrawerV2NestedRoot direction={direction}>
                            <DrawerV2Trigger asChild>
                                <ButtonV2
                                    text="Change photo"
                                    buttonType={ButtonV2Type.SECONDARY}
                                />
                            </DrawerV2Trigger>
                            <DrawerV2Portal>
                                <DrawerV2Overlay />
                                <DrawerV2Content>
                                    <DrawerV2Header>
                                        <DrawerV2Title>
                                            Change photo
                                        </DrawerV2Title>
                                        <DrawerV2Description>
                                            Nested in the first drawer.
                                        </DrawerV2Description>
                                    </DrawerV2Header>
                                </DrawerV2Content>
                            </DrawerV2Portal>
                        </DrawerV2NestedRoot>
                    </DrawerV2Body>
                </DrawerV2Content>
            </DrawerV2Portal>
        </DrawerV2>
    ),
}

export const Headless: Story = {
    parameters: { controls: { disable: true } },
    render: () => (
        <DrawerV2 direction="right">
            <DrawerV2Trigger asChild>
                <ButtonV2 text="Open headless drawer" />
            </DrawerV2Trigger>
            <DrawerV2Portal>
                <DrawerV2Overlay className="fixed inset-0 z-50 bg-black/40" />
                <DrawerV2Content className="fixed inset-y-0 right-0 z-50 flex w-[320px] flex-col bg-white p-6">
                    <DrawerV2Title>Styled by you</DrawerV2Title>
                    <DrawerV2Description>
                        Every class here comes from the app.
                    </DrawerV2Description>
                </DrawerV2Content>
            </DrawerV2Portal>
        </DrawerV2>
    ),
}
