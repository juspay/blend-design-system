import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

type LabelableElement = HTMLInputElement | HTMLTextAreaElement

type AssociatedLabel = {
    /** The browser already names the control from a `<label>`. */
    hasNativeLabel: boolean
    /**
     * Text of a `<label>` that wraps the component but that the browser
     * associated with another control inside it (a file input or a button),
     * because a wrapping label belongs to its first labelable descendant.
     */
    wrappingLabelText: string | undefined
}

const getWrappingLabelText = (
    control: LabelableElement,
    root: HTMLElement | null
): string | undefined => {
    const label = control.closest('label')
    if (!label || label.htmlFor) return undefined

    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT)
    let text = ''
    while (walker.nextNode()) {
        const node = walker.currentNode
        if (root?.contains(node)) continue
        if (node.parentElement?.closest('[aria-hidden="true"]')) continue
        text += node.textContent
    }
    return text.replace(/\s+/g, ' ').trim() || undefined
}

/**
 * Finds the visible `<label>` for a control, so a default `aria-label` does
 * not override it (WCAG 2.5.3 Label in Name).
 *
 * @param rootRef The component's outermost element; its own text is not part
 * of a wrapping label.
 */
export const useAssociatedLabel = (
    controlRef: RefObject<LabelableElement | null>,
    rootRef: RefObject<HTMLElement | null>
): AssociatedLabel => {
    const [hasNativeLabel, setHasNativeLabel] = useState(false)
    const [wrappingLabelText, setWrappingLabelText] = useState<string>()

    // Labels live in the consumer's tree and can be added, removed or reworded
    // without any prop changing here, so this re-reads the DOM on every commit.
    // Both states are primitives: React bails out when nothing changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        const control = controlRef.current
        const isNative = (control?.labels?.length ?? 0) > 0
        setHasNativeLabel(isNative)
        setWrappingLabelText(
            control && !isNative
                ? getWrappingLabelText(control, rootRef.current)
                : undefined
        )
    })

    return { hasNativeLabel, wrappingLabelText }
}
