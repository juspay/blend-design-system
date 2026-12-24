'use client'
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
    DrawerV2Variant,
    ButtonV2,
    ButtonV2Type,
} from '@juspay/blend-design-system'
import React, { useState } from 'react'
import ComponentPreview from '@/components/features/Documentation/Previews/ComponentPreview'

const DrawerV2Preview = () => {
    const [isOpen, setIsOpen] = useState(false)

    const tsCode = `import {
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
    DrawerV2Variant,
    ButtonV2,
    ButtonV2Type,
} from '@juspay/blend-design-system'
import { useState } from 'react'

function MyComponent() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <ButtonV2
                text="Open Drawer"
                buttonType={ButtonV2Type.PRIMARY}
                onClick={() => setIsOpen(true)}
            />
            <DrawerV2
                open={isOpen}
                onOpenChange={setIsOpen}
                direction="right"
                variant={DrawerV2Variant.STYLED}
            >
                <DrawerV2Portal>
                    <DrawerV2Overlay />
                    <DrawerV2Content>
                        <DrawerV2Header>
                            <DrawerV2Title>Edit profile</DrawerV2Title>
                            <DrawerV2Description>
                                Update your details.
                            </DrawerV2Description>
                        </DrawerV2Header>
                        <DrawerV2Body>Drawer content goes here.</DrawerV2Body>
                        <DrawerV2Footer>
                            <DrawerV2Close asChild>
                                <ButtonV2
                                    text="Close"
                                    buttonType={ButtonV2Type.SECONDARY}
                                />
                            </DrawerV2Close>
                        </DrawerV2Footer>
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        </>
    )
}`

    const reCode = `@react.component
let make = () => {
  let (isOpen, setIsOpen) = React.useState(() => false)

  <>
    <ButtonV2Binding
      text="Open Drawer"
      buttonType=#primary
      onClick={_ => setIsOpen(_ => true)}
    />
    <DrawerV2Binding open={isOpen} onOpenChange={setIsOpen} direction=#right variant=#styled>
      <DrawerV2PortalBinding>
        <DrawerV2OverlayBinding />
        <DrawerV2ContentBinding>
          <DrawerV2HeaderBinding>
            <DrawerV2TitleBinding>{React.string("Edit profile")}</DrawerV2TitleBinding>
            <DrawerV2DescriptionBinding>{React.string("Update your details.")}</DrawerV2DescriptionBinding>
          </DrawerV2HeaderBinding>
          <DrawerV2BodyBinding>{React.string("Drawer content goes here.")}</DrawerV2BodyBinding>
          <DrawerV2FooterBinding>
            <DrawerV2CloseBinding asChild=true>
              <ButtonV2Binding text="Close" buttonType=#secondary />
            </DrawerV2CloseBinding>
          </DrawerV2FooterBinding>
        </DrawerV2ContentBinding>
      </DrawerV2PortalBinding>
    </DrawerV2Binding>
  </>
}`

    const bindingCode = `@module("@juspay/blend-design-system") @react.component
external make: (
  ~children: React.element,
  ~open: bool=?,
  ~onOpenChange: bool => unit=?,
  ~direction: [#top | #bottom | #left | #right]=?,
  ~variant: [#headless | #styled]=?,
) => React.element = "DrawerV2"`

    return (
        <ComponentPreview
            ts={tsCode}
            rescript={reCode}
            rescriptBinding={bindingCode}
        >
            <div className="flex flex-col items-center gap-4">
                <ButtonV2
                    text="Open Drawer"
                    buttonType={ButtonV2Type.PRIMARY}
                    onClick={() => setIsOpen(true)}
                />
                <DrawerV2
                    open={isOpen}
                    onOpenChange={setIsOpen}
                    direction="right"
                    variant={DrawerV2Variant.STYLED}
                >
                    <DrawerV2Portal>
                        <DrawerV2Overlay />
                        <DrawerV2Content>
                            <DrawerV2Header>
                                <DrawerV2Title>Edit profile</DrawerV2Title>
                                <DrawerV2Description>
                                    Update your details.
                                </DrawerV2Description>
                            </DrawerV2Header>
                            <DrawerV2Body>
                                Drawer content goes here.
                            </DrawerV2Body>
                            <DrawerV2Footer>
                                <DrawerV2Close asChild>
                                    <ButtonV2
                                        text="Close"
                                        buttonType={ButtonV2Type.SECONDARY}
                                    />
                                </DrawerV2Close>
                            </DrawerV2Footer>
                        </DrawerV2Content>
                    </DrawerV2Portal>
                </DrawerV2>
            </div>
        </ComponentPreview>
    )
}

export default DrawerV2Preview
