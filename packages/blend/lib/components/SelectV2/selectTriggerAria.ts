/**
 * ARIA for the V2 select triggers (`SingleSelectV2Trigger`,
 * `MultiSelectV2Trigger`), spread after the trigger's `rest` so it wins over
 * what a wrapping Radix Trigger clones in.
 *
 * - `aria-haspopup`/`aria-controls` are only asserted when the caller names
 *   the popup (`menuId`, or an explicit `popupRole`). The mobile panels open
 *   a Drawer instead of a listbox; there the Drawer's Dialog.Trigger already
 *   supplies `aria-haspopup="dialog"` and an `aria-controls` that resolves,
 *   and overriding them would point the combobox at a popup that does not
 *   exist.
 * - A combobox cannot be named from its content, so a trigger rendered
 *   without `aria-label`/`aria-labelledby` (e.g. composed standalone) falls
 *   back to its `label`, then its `placeholder`, rather than shipping
 *   unnamed.
 */
export const getSelectTriggerAria = ({
    rest,
    open,
    menuId,
    popupRole,
    label,
    placeholder,
}: {
    rest: Record<string, unknown>
    open: boolean
    menuId?: string
    popupRole?: 'listbox' | 'menu'
    label?: string
    placeholder?: string
}) => {
    const hasName = Boolean(rest['aria-label'] || rest['aria-labelledby'])
    const fallbackName = label || placeholder

    return {
        role: 'combobox' as const,
        'aria-expanded': open,
        ...((menuId !== undefined || popupRole !== undefined) && {
            'aria-haspopup': popupRole ?? 'listbox',
        }),
        ...(menuId !== undefined && {
            'aria-controls': open ? menuId : undefined,
        }),
        ...(!hasName && fallbackName && { 'aria-label': fallbackName }),
    }
}
