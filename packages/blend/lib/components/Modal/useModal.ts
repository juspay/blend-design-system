import { useCallback, useEffect, useRef, useState } from 'react'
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

    // Focus containment for the dialog. The mobile variants render through
    // vaul, which manages focus itself, so only the desktop paths register
    // a dialog element and activate the trap.
    useFocusTrap({
        enabled: isOpen,
        container: dialogElement,
        initialFocusRef: options.initialFocusRef,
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
