import { useEffect, useRef, useState } from 'react'
import { Platform, Pressable, View } from 'react-native'
import {
    TooltipV2Align,
    TooltipV2Side,
    TooltipV2Size,
    TooltipV2SlotDirection,
} from '@juspay/blend-design-system/node'
import type { TooltipV2TokensType } from '@juspay/blend-design-system/node'
import { useNativeTokens } from '../../theme/useNativeTokens'
import { useControllableState } from '../../hooks/useControllableState'
import { useLiveRegionAnnounce } from '../../a11y/useLiveRegion'
import { AnchoredOverlay } from '../../overlay/anchored/AnchoredOverlay'
import { parseDimension } from '../../adapters/cssStringAdapter'
import Text from '../../primitives/Text'
import type { TooltipNativeProps } from './tooltip.types'
import { webDataSet } from '../../primitives/dataSet'
import { subscribePointerHover } from './tooltipHover'

/**
 * Tooltip — the native port of web's `TooltipV2`.
 *
 * Anchored at every size (web parity — TooltipV2 has no mobile branch).
 * Long-press (or a hovering pointer, on web and iPad) shows it; a tap anywhere (the transparent backdrop) or the
 * Android back button dismisses. String content doubles as the trigger's
 * `accessibilityHint` and is announced when shown.
 */

/** `"4px 6px"` → vertical/horizontal points. */
function splitPadding(shorthand: unknown): { y: number; x: number } {
    const parts = String(shorthand ?? '')
        .trim()
        .split(/\s+/)
        .map((part) => parseDimension(part) ?? 0)
    const y = parts[0] ?? 0
    return { y, x: parts[1] ?? y }
}

const ARROW_SIZE = 7

export function Tooltip({
    children,
    content,
    slot,
    open,
    onOpenChange,
    side = TooltipV2Side.TOP,
    align = TooltipV2Align.CENTER,
    showArrow = true,
    size = TooltipV2Size.SM,
    slotDirection = TooltipV2SlotDirection.LEFT,
    delayDuration = 300,
    offset = 5,
    fullWidth = false,
    maxWidth,
    testID,
    style,
}: TooltipNativeProps) {
    const tokens = useNativeTokens<TooltipV2TokensType>('TOOLTIPV2')
    const [isOpen, setOpen] = useControllableState<boolean>(
        open,
        false,
        onOpenChange
    )

    // A hover-opened tooltip draws no backdrop: a touch-capturing layer
    // under the pointer would end the hover and close it again.
    // The ref is what the hover handlers read: react-native-web's Pressable
    // can keep the handlers from an earlier render, so state would be stale.
    const [openedByHover, setOpenedByHover] = useState(false)
    const openedByHoverRef = useRef(false)
    const setHoverOpened = (value: boolean) => {
        openedByHoverRef.current = value
        setOpenedByHover(value)
    }

    // react-native-web's Pressable contains hover: a pressable child (a menu
    // row, a Button) starting its hover ends the trigger's (a `hover:lock`
    // event), and React's onPointerEnter is built from the pointerover it
    // stops. The DOM's own pointerenter/leave reach every ancestor.
    const triggerRef = useRef<View>(null)
    const hoverHandlers = useRef({
        enter: () => {},
        leave: () => {},
    })
    hoverHandlers.current = {
        enter: () => {
            setHoverOpened(true)
            setOpen(true)
        },
        leave: () => {
            if (openedByHoverRef.current) setOpen(false)
        },
    }
    useEffect(
        () =>
            subscribePointerHover(
                triggerRef.current,
                () => hoverHandlers.current.enter(),
                () => hoverHandlers.current.leave()
            ),
        []
    )

    const stringContent = typeof content === 'string' ? content : undefined
    useLiveRegionAnnounce(stringContent, isOpen)

    const padding = splitPadding(tokens.padding[size])
    const resolvedMaxWidth =
        maxWidth ?? parseDimension(tokens.maxWidth[size] as string | number)

    return (
        <AnchoredOverlay
            open={isOpen}
            onRequestClose={() => setOpen(false)}
            placement={side}
            alignment={align}
            offset={offset}
            arrowSize={ARROW_SIZE}
            arrowAligned
            arrowColor={
                showArrow
                    ? String(tokens.background ?? '#181B25')
                    : 'transparent'
            }
            backdrop={openedByHover ? false : 'transparent'}
            testID={testID}
            contentDataSet={{ tooltip: 'tooltip' }}
            contentStyle={[
                {
                    backgroundColor: String(tokens.background ?? '#181B25'),
                    borderRadius:
                        parseDimension(
                            tokens.borderRadius[size] as string | number
                        ) ?? 6,
                    paddingVertical: padding.y,
                    paddingHorizontal: padding.x,
                    maxWidth: resolvedMaxWidth,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap:
                        parseDimension(tokens.gap[size] as string | number) ??
                        4,
                },
                style,
            ]}
            trigger={
                <Pressable
                    onLongPress={() => {
                        setHoverOpened(false)
                        setOpen(true)
                    }}
                    delayLongPress={delayDuration}
                    // Pointers hover, as web's TooltipV2 opens on. iPad pointers
                    // use Pressable's hover; web uses the DOM listeners above,
                    // since react-native-web ends this Pressable's hover the
                    // moment a hover-containing child starts its own.
                    {...(Platform.OS === 'web'
                        ? {}
                        : {
                              onHoverIn: () => hoverHandlers.current.enter(),
                              onHoverOut: () => hoverHandlers.current.leave(),
                          })}
                    ref={triggerRef}
                    accessibilityHint={stringContent}
                    style={fullWidth ? { alignSelf: 'stretch' } : undefined}
                    testID={testID ? `${testID}-trigger` : undefined}
                >
                    {children}
                </Pressable>
            }
        >
            {slot && slotDirection === TooltipV2SlotDirection.LEFT ? (
                <View {...webDataSet({ element: 'leading-icon' })}>{slot}</View>
            ) : null}
            {typeof content === 'string' ? (
                <Text
                    color={String(tokens.text.color ?? '#FFFFFF')}
                    fontSize={tokens.text.fontSize[size] as string | number}
                    fontWeight={tokens.text.fontWeight[size] as string | number}
                    lineHeight={tokens.text.lineHeight[size] as string | number}
                    {...webDataSet({
                        element: 'tooltip-text',
                        id: content || 'tooltip-text',
                    })}
                >
                    {content}
                </Text>
            ) : (
                content
            )}
            {slot && slotDirection === TooltipV2SlotDirection.RIGHT ? (
                <View {...webDataSet({ element: 'trailing-icon' })}>
                    {slot}
                </View>
            ) : null}
        </AnchoredOverlay>
    )
}

Tooltip.displayName = 'Tooltip'

export default Tooltip
