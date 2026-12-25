/**
 * The preview, controls and code for a component. It is a large part of the
 * site, so the overview shows without waiting for it.
 */
export const loadWorkbench = () =>
    import('./Workbench').then(({ Workbench }) => ({ default: Workbench }))
