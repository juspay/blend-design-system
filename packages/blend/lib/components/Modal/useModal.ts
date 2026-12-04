import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react'
import { getPortalContainer, cleanupPortalContainer } from './modal.utils'
import { useFocusTrap } from '../../hooks/useFocusTrap'

const ANIMATION_DURATION = 300

/**
 * Stack of open modals. Escape must only dismiss the topmost dialog, so
 * every open modal registers itself here and its keydown handler checks
 * the top of the stack before closing.
 */
type ModalStackEntry = { id: symbol }
const modalStack: ModalStackEntry[] = []

const isTopmostModal = (entry: ModalStackEntry): boolean =>
    modalStack[modalStack.length - 1] === entry

export interface UseModalOptions {
    /**
     * Element to focus when the dialog opens. Defaults to the first
     * focusable element inside the dialog.
     */
    initialFocusRef?: React.RefObject<HTMLElement | null>
}

export const useModal = (
    isOpen: boolean,
    onClose: () => void,
    options: UseModalOptions = {}
) => {
    const [shouldRender, setShouldRender] = useState(false)
    const [isAnimatingIn, setIsAnimatingIn] = useState(false)
    const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
        null
    )
    const [dialogElement, setDialogElement] = useState<HTMLElement | null>(null)

    // Keep the latest close handler without re-binding the document
    // listener, so Escape never fires a stale closure
    const onCloseRef = useRef(onClose)
    useEffect(() => {
        onCloseRef.current = onClose
    })

    const handleDialogRef = useCallback((element: HTMLElement | null) => {
        setDialogElement(element)
    }, [])

    // Element to restore focus to when the dialog closes. Captured in a
    // layout effect — which runs before the passive effect that mounts
    // the dialog content — so focus React moved into the dialog during
    // commit (e.g. an input with `autoFocus`) cannot hijack the restore
    // target: it would otherwise be the focused element by the time the
    // trap activates.
    const returnFocusRef = useRef<HTMLElement | null>(null)
    useLayoutEffect(() => {
        if (isOpen) {
            returnFocusRef.current =
                document.activeElement as HTMLElement | null
        } else {
            returnFocusRef.current = null
        }
    }, [isOpen])

    // Focus containment for the dialog. The mobile variants render through
    // vaul, which manages focus itself, so only the desktop paths register
    // a dialog element and activate the trap.
    //
    // returnFocusRef.current is read during render ON PURPOSE: the value
    // is captured when the trap is created, and the trap only activates
    // in a later render (once the dialog element registers), by which time
    // the layout effect above has stored the opener. Reading it lazily at
    // deactivation would return null — the closing layout effect resets
    // the ref before the trap's passive cleanup runs — and focus would
    // return to whatever autoFocus put inside the closing dialog.
    useFocusTrap({
        enabled: isOpen,
        container: dialogElement,
        initialFocusRef: options.initialFocusRef,
        returnFocusTo: returnFocusRef.current,
    })

    // Single combined effect for all modal lifecycle management
    useEffect(() => {
        // Animation and portal container logic
        if (isOpen) {
            // Start rendering
            setShouldRender(true)
            setIsAnimatingIn(false)

            // Get portal container
            const container = getPortalContainer()
            setPortalContainer(container)

            document.body.style.setProperty(
                'pointer-events',
                'auto',
                'important'
            )

            // Registration order assumes dialogs open in separate commits —
            // the real-world pattern — so effects run in open order. React
            // runs passive effects child-first, so a nested modal that
            // opens in the SAME commit as its parent would register first
            // and leave the parent on top of the stack (Escape would then
            // dismiss the parent first). That rare case is an accepted
            // limitation; the topmost modal is assumed to be the one that
            // opened last.
            const stackEntry: ModalStackEntry = { id: Symbol() }
            modalStack.push(stackEntry)

            let animationFrame2: number | null = null
            const animationFrame1 = requestAnimationFrame(() => {
                animationFrame2 = requestAnimationFrame(() => {
                    setIsAnimatingIn(true)
                })
            })

            // Escape key handling — dismisses the topmost modal only
            const handleEscapeKey = (event: KeyboardEvent) => {
                if (event.key !== 'Escape') return
                if (event.defaultPrevented) return
                if (!isTopmostModal(stackEntry)) return
                event.preventDefault()
                onCloseRef.current()
            }

            document.addEventListener('keydown', handleEscapeKey)

            return () => {
                cancelAnimationFrame(animationFrame1)
                if (animationFrame2 !== null) {
                    cancelAnimationFrame(animationFrame2)
                }
                const stackIndex = modalStack.indexOf(stackEntry)
                if (stackIndex !== -1) {
                    modalStack.splice(stackIndex, 1)
                }
                document.removeEventListener('keydown', handleEscapeKey)
                document.body.style.removeProperty('pointer-events')
            }
        } else {
            // Start exit animation
            setIsAnimatingIn(false)

            // Wait for animation to complete before cleanup
            const exitTimer = setTimeout(() => {
                setShouldRender(false)
                setPortalContainer(null)
                cleanupPortalContainer()
            }, ANIMATION_DURATION)

            return () => {
                clearTimeout(exitTimer)
            }
        }
    }, [isOpen])

    return {
        shouldRender,
        isAnimatingIn,
        portalContainer,
        setDialogElement: handleDialogRef,
    }
}
