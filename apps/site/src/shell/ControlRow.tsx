import { useId, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import {
    ButtonV2,
    ButtonV2Size,
    ButtonV2SubType,
} from '@juspay/blend-design-system'
import type { FieldControl } from '../engine/definePlayground'
import { usePalette } from '../engine/usePalette'
import { Block, Text, useBreakpoints } from '../lib/blendInternals'
import { needsOwnLine } from './controlGroups'

const ResetButton = ({
    name,
    onReset,
}: {
    name: string
    onReset: () => void
}) => (
    <ButtonV2
        aria-label={`Reset ${name}`}
        size={ButtonV2Size.SMALL}
        subType={ButtonV2SubType.INLINE}
        leftSlot={{ slot: <RotateCcw size={12} aria-hidden="true" /> }}
        onClick={onReset}
    />
)

/** A prop's name on the left and its control on the right. */
export const ControlRow = ({
    name,
    control,
    isSet,
    onReset,
    children,
}: {
    name: string
    control: FieldControl
    isSet: boolean
    /** Missing while the prop still has the preset's value. */
    onReset?: () => void
    children: (labelId: string) => ReactNode
}) => {
    const { text, muted } = usePalette()
    const isSmall = useBreakpoints().breakPointLabel === 'sm'
    const labelId = useId()
    const isToggle = control.kind === 'toggle'
    const isStacked = needsOwnLine(control) || (isSmall && !isToggle)
    return (
        <Block
            display="flex"
            flexDirection={isStacked ? 'column' : 'row'}
            alignItems={isStacked ? 'stretch' : 'center'}
            gap={isStacked ? 8 : 16}
            minHeight={isStacked ? undefined : 36}
        >
            <Block
                flexGrow={1}
                flexShrink={1}
                flexBasis={isStacked ? 'auto' : '38%'}
                minWidth={0}
            >
                <Block display="flex" alignItems="center" gap={4}>
                    {/* On a Block, because Text does not pass `id` through. */}
                    <Block as="span" id={labelId}>
                        <Text
                            as="span"
                            variant="body.md"
                            fontWeight={isSet ? 600 : 400}
                            color={isSet ? text : muted}
                            style={{ overflowWrap: 'anywhere' }}
                        >
                            {name}
                        </Text>
                    </Block>
                    {onReset && <ResetButton name={name} onReset={onReset} />}
                </Block>
                {control.hint && (
                    <Text variant="body.sm" color={muted}>
                        {control.hint}
                    </Text>
                )}
            </Block>
            {/* A switch keeps its own width, which leaves the rest to the name. */}
            <Block
                flexGrow={isToggle ? 0 : 1}
                flexShrink={isToggle ? 0 : 1}
                flexBasis={isStacked || isToggle ? 'auto' : '62%'}
                minWidth={0}
                // Cancels the space `SwitchV2` keeps for a label of its own.
                marginRight={isToggle ? -8 : undefined}
            >
                {children(labelId)}
            </Block>
        </Block>
    )
}
