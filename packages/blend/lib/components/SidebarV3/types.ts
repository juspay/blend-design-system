import type { ReactNode, Ref } from 'react'
import type { SidebarV2Props } from '../SidebarV2/types'
import type { TextInputV2Props } from '../InputsV2/TextInputV2/TextInputV2.types'

/**
 * Built-in quick search, rendered with Blend's `TextInputV2`. Pass `value` and
 * `onChange` like any controlled input; everything else is optional.
 */
export type SidebarV3SearchProps = Omit<
    TextInputV2Props,
    | 'label'
    | 'subLabel'
    | 'hintText'
    | 'helpIconText'
    | 'error'
    | 'dropdown'
    | 'passwordToggle'
    | 'leftSlot'
    | 'rightSlot'
> & {
    /** Shortcut hint shown at the end of the field (e.g. `'⌘K'`). Display only: the app owns the key handler. */
    shortcut?: string
    /** Ref to the underlying `<input>`, e.g. to focus it from a keyboard shortcut. */
    inputRef?: Ref<HTMLInputElement>
}

/** SidebarV2 navigation with the signed-off dashboard frame. */
export type SidebarV3Props = SidebarV2Props & {
    /** Content of the account strip above the rounded application surface. */
    topStrip: ReactNode
    /** Optional localized accessible name for the strip landmark. */
    topStripLabel?: string
    /**
     * Built-in quick search using Blend's `TextInputV2`, placed after the
     * merchant header and before navigation. Ignored when `sidebarSearch` is set.
     */
    search?: SidebarV3SearchProps
    /** Custom search content. Takes precedence over `search`; prefer `search` unless the app needs its own control. */
    sidebarSearch?: ReactNode
}

export type { SidebarV2StateChangeType as SidebarV3StateChangeType } from '../SidebarV2/types'
