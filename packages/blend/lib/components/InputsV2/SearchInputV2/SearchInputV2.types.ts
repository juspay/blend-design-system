/**
 * Platform-neutral core of the SearchInputV2 API — `@juspay/blend-native`
 * derives its SearchInput props from this; ReactNode slots and DOM event
 * handlers stay web-only.
 */
export type SearchInputBaseProps = {
    error?: boolean
    value?: string
    allowClear?: boolean
    onClear?: () => void
    disabled?: boolean
}

export type SearchInputV2Props = SearchInputBaseProps & {
    /**
     * Shown below the field while `error` is true, and linked to the input
     * via `aria-describedby`. Web-only.
     */
    errorMessage?: string
    /**
     * Shown below the field and linked to the input via `aria-describedby`.
     * Replaced by `errorMessage` when one is showing. With `error` but no
     * `errorMessage` the hint stays, in its normal colour, so an invalid
     * field still has a description. Web-only.
     */
    hintText?: string
    leftSlot?: React.ReactNode
    rightSlot?: React.ReactNode
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
    clearIcon?: React.ReactNode
    onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void
} & Omit<
        React.InputHTMLAttributes<HTMLInputElement>,
        'size' | 'style' | 'className' | 'placeholderStyles' | 'required'
    >
