import {
    ButtonV2,
    ButtonV2Size,
    ButtonV2Type,
    EmptyState,
    KeyValuePairV2,
} from '@juspay/blend-design-system'
import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import { Section } from './Section'

export type LoggedEvent = { id: number; handler: string; summary: string }

export const Events = ({
    events,
    onClear,
}: {
    events: LoggedEvent[]
    onClear: () => void
}) => {
    if (events.length === 0) {
        return (
            <EmptyState
                size="sm"
                title="No events yet"
                description="Use the component in the preview to see which handlers it calls."
            />
        )
    }
    return (
        <Block paddingY={24}>
            <Section
                title="Events"
                subtitle="Newest first."
                trailing={
                    <ButtonV2
                        text="Clear events"
                        size={ButtonV2Size.SMALL}
                        buttonType={ButtonV2Type.SECONDARY}
                        onClick={onClear}
                    />
                }
            >
                <Block
                    display="flex"
                    flexDirection="column"
                    gap={16}
                    padding={20}
                >
                    {events.map(({ id, handler, summary }) => (
                        <KeyValuePairV2
                            key={id}
                            keyString={handler}
                            value={summary}
                        />
                    ))}
                </Block>
            </Section>
        </Block>
    )
}
