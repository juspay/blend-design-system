/**
 * Listen for the DOM's `pointerenter`/`pointerleave` on a react-native-web
 * host node. Unlike React's synthesized `onPointerEnter` (built from bubbling
 * `pointerover`, which a hover-containing child Pressable stops), these fire
 * on every ancestor the pointer enters. A native view has no
 * `addEventListener`, so this is a no-op off web. Returns the unsubscribe.
 */
export function subscribePointerHover(
    node: unknown,
    onEnter: () => void,
    onLeave: () => void
): () => void {
    const target = node as Partial<EventTarget> | null
    if (
        !target ||
        typeof target.addEventListener !== 'function' ||
        typeof target.removeEventListener !== 'function'
    ) {
        return () => {}
    }
    target.addEventListener('pointerenter', onEnter)
    target.addEventListener('pointerleave', onLeave)
    return () => {
        target.removeEventListener?.('pointerenter', onEnter)
        target.removeEventListener?.('pointerleave', onLeave)
    }
}
