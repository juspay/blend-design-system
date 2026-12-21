import React, {
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react'
import {
    BackHandler,
    Platform,
    Pressable,
    StyleSheet,
    useWindowDimensions,
    View,
    type LayoutChangeEvent,
    type StyleProp,
    type ViewStyle,
} from 'react-native'
import Animated, {
    Easing,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { Portal } from '../portal'
import { SafeAreaInsetsContext } from '../safeAreaInsets'
import { useKeyboardHeight } from '../useKeyboardHeight'
import { MOTION_DURATION, MOTION_EASING } from '../../motion/motion'
import { useReduceMotion } from '../../motion/useReduceMotion'
import {
    resolveSheetDrag,
    resolveSheetMaxHeight,
    shouldActivateSheetPan,
    shouldDismissSheet,
    shouldSheetConsumeDrag,
    SHEET_MAX_HEIGHT_FRACTION,
} from './sheetMath'
import { SheetGestureContext } from './sheetGestureContext'
import type { SheetGestureValue } from './sheetGestureContext'
import { webDataSet, type WebDataSet } from '../../primitives/dataSet'

/**
 * BottomSheet — the gesture-driven sheet foundation.
 *
 * The native replacement for `vaul` and the phone presentation web already
 * prescribes in its Mobile* variants (mobileModalV2, MobileSingleSelectV2,
 * MobilePopoverV2): DrawerV2 and the phone modes of Select/Menu/Modal
 * compose this primitive and pass their token values in — the sheet itself
 * carries structure and physics, not design decisions, which is why its
 * colour props have plain defaults instead of token lookups.
 *
 * Controlled: `open` drives it; every dismiss route (drag, backdrop, the
 * Android back button) calls `onClose` and the owner flips `open` — the
 * exit animation runs, then the sheet unmounts from the portal layer.
 *
 * Requirements: `react-native-reanimated` and `react-native-gesture-handler`
 * (required peers), and a `GestureHandlerRootView` at the app root — apps
 * using react-navigation already have one. `react-native-safe-area-context`
 * is optional: with it (and its provider) mounted, the sheet pads itself
 * past the home indicator; without it the bottom inset is 0.
 *
 * Reduce-motion: the slide collapses to a fade (`useReduceMotion`).
 */

export type BottomSheetProps = {
    /** Whether the sheet is presented. */
    open: boolean
    /** Called whenever the sheet asks to close; the owner flips `open`. */
    onClose: () => void
    children?: React.ReactNode
    /** Cap on sheet height as a fraction of the window. Default 0.9. */
    maxHeightFraction?: number
    /** Backdrop fill. Defaults to 50% black. */
    backdropColor?: string
    /** Sheet surface colour. Component layers pass their token value. */
    backgroundColor?: string
    /** Radius of the two top corners. */
    topRadius?: number
    /** Show the drag handle. Default true. */
    showHandle?: boolean
    handleColor?: string
    /** Overrides the handle geometry (width/height/margins). */
    handleStyle?: StyleProp<ViewStyle>
    /** Allow drag-down to dismiss. Default true. */
    dragToDismiss?: boolean
    /** Dismiss when the backdrop is pressed. Default true. */
    dismissOnBackdropPress?: boolean
    /**
     * How the sheet reacts to the soft keyboard. `'translate'` slides the
     * sheet up by the keyboard's height (over the bottom inset) and shrinks
     * its max height to match. `'auto'` (default) translates on iOS and does
     * nothing on Android — with the default `adjustResize` soft-input mode
     * the Android window itself shrinks and the bottom-anchored sheet
     * already rises, so translating would double-compensate. Android apps
     * running `adjustPan`/`adjustNothing` should pass `'translate'`.
     */
    keyboardAvoidance?: 'auto' | 'translate' | 'none'
    accessibilityLabel?: string
    testID?: string
    /** `data-*` attributes for the sheet surface on react-native-web. */
    dataSet?: WebDataSet
    /** Style escape hatch for the sheet surface. */
    style?: StyleProp<ViewStyle>
}

const ENTER = {
    duration: MOTION_DURATION.slow,
    easing: Easing.bezier(...MOTION_EASING.decelerate),
}
const EXIT = {
    duration: MOTION_DURATION.normal,
    easing: Easing.bezier(...MOTION_EASING.accelerate),
}

export function BottomSheet({
    open,
    onClose,
    children,
    maxHeightFraction = SHEET_MAX_HEIGHT_FRACTION,
    backdropColor = 'rgba(0, 0, 0, 0.5)',
    backgroundColor = '#FFFFFF',
    topRadius = 16,
    showHandle = true,
    handleColor = 'rgba(0, 0, 0, 0.2)',
    handleStyle,
    dragToDismiss = true,
    dismissOnBackdropPress = true,
    keyboardAvoidance = 'auto',
    accessibilityLabel,
    testID,
    dataSet,
    style,
}: BottomSheetProps) {
    // Mounted outlives `open` by one exit animation.
    const [mounted, setMounted] = useState(open)
    const progress = useSharedValue(0)
    const dragY = useSharedValue(0)
    const sheetHeight = useSharedValue(0)
    // Scroll offset of a BottomSheetScrollable inside the sheet (0 when none
    // is registered), and the translation captured at the instant the sheet
    // starts consuming the drag (-1 = not consuming).
    const scrollOffsetY = useSharedValue(0)
    const capturedY = useSharedValue(-1)
    const keyboardOffset = useSharedValue(0)
    const window = useWindowDimensions()
    const insets = useContext(SafeAreaInsetsContext)
    const reduceMotion = useReduceMotion()
    const keyboard = useKeyboardHeight()

    const unmount = useCallback(() => setMounted(false), [])

    const avoidsKeyboard =
        keyboardAvoidance === 'translate' ||
        (keyboardAvoidance === 'auto' && Platform.OS === 'ios')
    const keyboardHeight = avoidsKeyboard
        ? Math.max(0, keyboard.height - (insets?.bottom ?? 0))
        : 0

    useEffect(() => {
        // Functional motion (the sheet must clear the keyboard), so reduce
        // motion only skips the easing, not the move.
        keyboardOffset.value = reduceMotion
            ? keyboardHeight
            : withTiming(keyboardHeight, {
                  duration: MOTION_DURATION.normal,
                  easing: Easing.bezier(...MOTION_EASING.standard),
              })
    }, [keyboardHeight, keyboardOffset, reduceMotion])

    useEffect(() => {
        if (open) {
            setMounted(true)
            // A remount starts the inner list back at its top; without this a
            // stale offset from the previous session would pin the sheet.
            scrollOffsetY.value = 0
            progress.value = withTiming(1, ENTER)
        } else {
            // Drag offset folds into the exit so a gesture-dismissed sheet
            // continues downward from wherever the finger left it.
            dragY.value = withTiming(0, EXIT)
            progress.value = withTiming(0, EXIT, (finished) => {
                if (finished) runOnJS(unmount)()
            })
        }
    }, [open, progress, dragY, scrollOffsetY, unmount])

    // Android hardware back closes the sheet instead of the screen.
    useEffect(() => {
        if (!open) return
        const subscription = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                onClose()
                return true
            }
        )
        return () => subscription.remove()
    }, [open, onClose])

    const onSheetLayout = useCallback(
        (event: LayoutChangeEvent) => {
            sheetHeight.value = event.nativeEvent.layout.height
        },
        [sheetHeight]
    )

    // Scroll-aware drag: the pan runs simultaneously with the native scroll
    // gesture of any BottomSheetScrollable below, but activates MANUALLY —
    // only once the finger has travelled downward while the inner list sits
    // at its top. Until then it stays undetermined, so the list scrolls
    // freely in both directions (an eagerly-activated pan starves the
    // scroll view of the downward moves). If the list reaches its top
    // mid-gesture, the pan activates then and the capture logic picks the
    // sheet up from under the finger. `failOffsetX` hands horizontal swipes
    // to the content.
    const touchStartY = useSharedValue(0)
    const pan = Gesture.Pan()
        .enabled(dragToDismiss)
        .manualActivation(true)
        .failOffsetX([-16, 16])
        .onTouchesDown((event) => {
            touchStartY.value = event.changedTouches[0]?.y ?? 0
        })
        .onTouchesMove((event, stateManager) => {
            const travel = (event.changedTouches[0]?.y ?? 0) - touchStartY.value
            if (shouldActivateSheetPan(travel, scrollOffsetY.value)) {
                stateManager.activate()
            }
        })
        .onBegin(() => {
            capturedY.value = -1
        })
        .onChange((event) => {
            if (capturedY.value < 0) {
                if (
                    !shouldSheetConsumeDrag(
                        scrollOffsetY.value,
                        event.translationY
                    )
                ) {
                    return
                }
                capturedY.value = event.translationY
            }
            dragY.value = resolveSheetDrag(event.translationY, capturedY.value)
        })
        .onEnd((event) => {
            if (capturedY.value < 0) return
            const effectiveDrag = resolveSheetDrag(
                event.translationY,
                capturedY.value
            )
            if (
                shouldDismissSheet(
                    effectiveDrag,
                    event.velocityY,
                    sheetHeight.value
                )
            ) {
                runOnJS(onClose)()
            } else {
                dragY.value = withSpring(0, { damping: 22, stiffness: 320 })
            }
        })

    // The gesture is rebuilt each render (the GestureDetector pattern); the
    // context value tracks it so scrollables always compose with the current
    // pan.
    const gestureValue = useMemo<SheetGestureValue>(
        () => ({ panGesture: pan, scrollOffsetY }),
        [pan, scrollOffsetY]
    )

    const windowHeight = window.height
    const sheetStyle = useAnimatedStyle(() => {
        if (reduceMotion) {
            return {
                opacity: progress.value,
                transform: [{ translateY: dragY.value - keyboardOffset.value }],
            }
        }
        // Until the first layout lands, the full window height keeps the
        // sheet parked off-screen instead of flashing in place.
        const height = sheetHeight.value || windowHeight
        return {
            opacity: 1,
            transform: [
                {
                    translateY:
                        (1 - progress.value) * height +
                        dragY.value -
                        keyboardOffset.value,
                },
            ],
        }
    }, [reduceMotion, windowHeight])

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: progress.value,
    }))

    if (!mounted) return null

    const maxHeight = resolveSheetMaxHeight(
        windowHeight,
        insets?.top ?? 0,
        maxHeightFraction,
        keyboardHeight
    )

    return (
        <Portal modal>
            <Animated.View
                style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: backdropColor },
                    backdropStyle,
                ]}
                testID={testID ? `${testID}-backdrop` : undefined}
                // The sheet is the modal surface; VoiceOver skips the
                // backdrop (it could not reach it past
                // accessibilityViewIsModal anyway).
                accessible={false}
                importantForAccessibility="no-hide-descendants"
            >
                <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={dismissOnBackdropPress ? onClose : undefined}
                />
            </Animated.View>

            <GestureDetector gesture={pan}>
                <Animated.View
                    onLayout={onSheetLayout}
                    accessibilityViewIsModal
                    // VoiceOver's two-finger Z scrub dismisses the sheet.
                    onAccessibilityEscape={onClose}
                    accessibilityLabel={accessibilityLabel}
                    testID={testID}
                    {...(dataSet ? webDataSet(dataSet) : {})}
                    style={[
                        styles.sheet,
                        {
                            maxHeight,
                            backgroundColor,
                            borderTopLeftRadius: topRadius,
                            borderTopRightRadius: topRadius,
                            paddingBottom: insets?.bottom ?? 0,
                        },
                        sheetStyle,
                        style,
                    ]}
                >
                    {showHandle ? (
                        <View
                            style={[
                                styles.handle,
                                { backgroundColor: handleColor },
                                handleStyle,
                            ]}
                        />
                    ) : null}
                    <SheetGestureContext.Provider value={gestureValue}>
                        {children}
                    </SheetGestureContext.Provider>
                </Animated.View>
            </GestureDetector>
        </Portal>
    )
}

BottomSheet.displayName = 'BottomSheet'

const styles = StyleSheet.create({
    sheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
    },
    handle: {
        alignSelf: 'center',
        width: 36,
        height: 4,
        borderRadius: 2,
        marginTop: 8,
        marginBottom: 4,
    },
})

export default BottomSheet
