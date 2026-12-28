import { ReactNode } from 'react'

// =============================================================================
// ENUMS
// =============================================================================

export enum DateRangePreset {
    CUSTOM = 'custom',
    TODAY = 'today',
    YESTERDAY = 'yesterday',
    TOMORROW = 'tomorrow',
    LAST_30_MINUTES = 'last30Minutes',
    LAST_1_HOUR = 'last1Hour',
    LAST_6_HOURS = 'last6Hours',
    LAST_24_HOURS = 'last24Hours',
    LAST_7_DAYS = 'last7Days',
    LAST_30_DAYS = 'last30Days',
    THIS_MONTH = 'thisMonth',
    LAST_MONTH = 'lastMonth',
    LAST_3_MONTHS = 'last3Months',
    LAST_12_MONTHS = 'last12Months',
    NEXT_7_DAYS = 'next7Days',
    NEXT_30_DAYS = 'next30Days',
    NEXT_3_MONTHS = 'next3Months',
    NEXT_12_MONTHS = 'next12Months',
}

export enum DateRangePickerSize {
    SMALL = 'sm',
    MEDIUM = 'md',
    LARGE = 'lg',
}

/**
 * Predefined format presets for common date display patterns
 */
export enum DateFormatPreset {
    SHORT_RANGE = 'short-range', // "Sep 3-5 2025"
    MEDIUM_RANGE = 'medium-range', // "Sep 3 - Sep 5 2025"
    LONG_RANGE = 'long-range', // "Sep 3 2025 - Sep 5 2025"
    SHORT_SINGLE = 'short-single', // "Sep 3 2025"
    MEDIUM_SINGLE = 'medium-single', // "September 3, 2025"
    LONG_SINGLE = 'long-single', // "September 3rd, 2025"
    ISO_RANGE = 'iso-range', // "2025-09-03 - 2025-09-05"
    US_RANGE = 'us-range', // "09/03/2025 - 09/05/2025"
    CUSTOM = 'custom', // Use custom format function
}

/**
 * Haptic feedback types for different interactions
 */
export enum HapticFeedbackType {
    SELECTION = 'selection',
    IMPACT = 'impact',
    NOTIFICATION = 'notification',
}

/**
 * Validation error types for date inputs
 */
export enum DateValidationError {
    NONE = 'none',
    INVALID_FORMAT = 'format',
    INVALID_DATE = 'invalid-date',
    OUT_OF_RANGE = 'out-of-range',
    INVALID_TIME_ORDER = 'invalid-time-order',
    MISSING_DATES = 'missing-dates',
    FUTURE_DATE_DISABLED = 'future-date-disabled',
    PAST_DATE_DISABLED = 'past-date-disabled',
}

/**
 * Calendar interaction modes
 */
export enum CalendarInteractionMode {
    SINGLE_DATE = 'single-date',
    DATE_RANGE = 'date-range',
}

// =============================================================================
// TYPES
// =============================================================================

export type DateRange = {
    startDate: Date
    endDate?: Date
    showTimePicker?: boolean
}

/**
 * Custom format function type for advanced formatting
 */
export type CustomFormatFunction = (
    range: DateRange,
    options?: {
        includeTime?: boolean
        includeYear?: boolean
        separator?: string
        locale?: string
    }
) => string

/**
 * Format configuration for date display
 */
export type DateFormatConfig = {
    preset?: DateFormatPreset
    customFormat?: CustomFormatFunction
    includeTime?: boolean
    includeYear?: boolean
    separator?: string
    /**
     * BCP 47 tag for this call only.
     *
     * Precedence is: this value, then `ThemeProvider`'s `locale`, then
     * `'en-US'`. Setting it here pins the format regardless of the provider,
     * which is why it is the highest tier.
     */
    locale?: string
    timeFormat?: '12h' | '24h'
}

/**
 * Custom trigger configuration
 */
export type TriggerConfig = {
    element?: ReactNode
    placeholder?: string
    showIcon?: boolean
    icon?: ReactNode
    style?: React.CSSProperties
    renderTrigger?: (props: {
        selectedRange: DateRange | undefined
        isOpen: boolean
        isDisabled: boolean
        formattedValue: string
        onClick: () => void
    }) => ReactNode
}

export type DateRangePickerPopoverConfig = {
    side?: 'top' | 'right' | 'bottom' | 'left'
    align?: 'start' | 'center' | 'end'
    sideOffset?: number
}

/**
 * Date validation result
 */
export type DateValidationResult = {
    isValid: boolean
    error: DateValidationError
    message?: string
}

/**
 * Date range validation result
 */
export type DateRangeValidationResult = {
    isValid: boolean
    error: DateValidationError
    message?: string
}

/**
 * Calendar month data structure
 */
export type CalendarMonth = {
    month: number
    year: number
    index?: number
}

/**
 * Picker column data
 */
export type PickerColumnData = {
    items: (string | number)[]
    selectedIndex: number
}

/**
 * Custom preset configuration for predefined presets
 */
export type CustomPresetConfig = {
    preset: DateRangePreset
    label?: string
    visible?: boolean
}

/**
 * Custom preset definition for truly custom presets
 */
export type CustomPresetDefinition = {
    id: string
    label: string
    getDateRange: () => DateRange
    visible?: boolean
}

/**
 * Presets configuration - can be predefined presets, custom configs, or custom definitions
 */
export type PresetsConfig = (
    | DateRangePreset
    | CustomPresetConfig
    | CustomPresetDefinition
)[]

// =============================================================================
// COMPONENT PROPS
// =============================================================================

/**
 * Function type for custom date disabling logic
 * @param date The date to check
 * @param currentRange The current in-progress selected range (if any)
 * @returns true if the date should be disabled, false otherwise
 */
export type CustomDateDisableFunction = (
    date: Date,
    currentRange?: DateRange
) => boolean

/**
 * Function type for custom range calculation
 * @param selectedDate The date that was selected
 * @param currentRange The current date range
 * @param isStartDate Whether the selected date is for start or end
 * @returns The new date range or null to use default behavior
 */
export type CustomRangeCalculationFunction = (
    selectedDate: Date,
    currentRange: DateRange,
    isStartDate: boolean
) => DateRange | null

/**
 * Configuration for automatic range calculation
 */
export type AutoRangeConfig = {
    /** Number of days to add to start date for end date */
    rangeDays?: number
    /** Number of hours to add to start date for end date */
    rangeHours?: number
    /** Number of minutes to add to start date for end date */
    rangeMinutes?: number
    /** Whether to include the start date in the range (true) or exclude it (false) */
    includeStartDate?: boolean
    /** Custom function to calculate the range */
    customCalculation?: CustomRangeCalculationFunction
}

/**
 * Function type for custom range calculation
 * @param startDate The selected start date
 * @param currentRange The current selected range (if any)
 * @returns The calculated end date, or null to use default behavior
 */
export type CustomRangeCalculatorFunction = (
    startDate: Date,
    currentRange?: DateRange
) => Date | null

/**
 * Configuration for custom range behavior
 */
export type CustomRangeConfig = {
    /**
     * Function to calculate end date based on start date
     */
    calculateEndDate?: CustomRangeCalculatorFunction

    /**
     * Fixed number of days for the range (alternative to calculateEndDate)
     */
    fixedDayRange?: number

    /**
     * Reference date range to use for comparison/duration calculation
     * When provided, the component will calculate a range with the same duration
     */
    referenceRange?: DateRange

    /**
     * Number of days to go backward for backward ranges (e.g., last 5 days)
     * Used when calculateEndDate returns the same date as clicked date
     * @default 6
     */
    backwardDays?: number

    /**
     * Whether to allow manual end date selection when using custom range logic
     * @default false
     */
    allowManualEndDateSelection?: boolean

    /**
     * Whether to apply custom range logic to preset selections
     * @default false
     */
    applyToPresets?: boolean
}

/**
 * Preset selection callback data
 */
export type PresetSelectionData = {
    preset: DateRangePreset
    label: string
    dateRange: DateRange
    formattedStartDate: string
    formattedEndDate: string
    formattedStartTime: string
    formattedEndTime: string
}

/**
 * Per-day render config passed to `renderDay`.
 *
 * `date` is local midnight, the same convention as `minDate`/`maxDate`.
 */
export type RenderDayConfig = {
    date: Date
    isStart: boolean
    isEnd: boolean
    isSingleDate: boolean
    isRangeDay: boolean
    isTodayDay: boolean
    isDisabled: boolean
}

export type DateRangePickerProps = {
    value?: DateRange
    onChange?: (range: DateRange) => void
    onPresetSelection?: (data: PresetSelectionData) => void
    showDateTimePicker?: boolean
    showDateInput?: boolean
    showPresets?: boolean
    customPresets?: PresetsConfig
    placeholder?: string
    isDisabled?: boolean
    icon?: ReactNode
    minDate?: Date
    maxDate?: Date
    maxRangeDays?: number
    dateFormat?: string
    /**
     * Selection resolution. `'day'` (the default) is the original behaviour and
     * is untouched by this prop's existence.
     *
     * `'month'` swaps the day calendar for a month grid with year navigation
     * and selects a **month range**: `startDate` becomes the first day of the
     * start month and `endDate` the last day of the end month, both at local
     * midnight — the same midnight convention a day-granularity range uses.
     * `minDate` / `maxDate` are compared at month resolution, so a `minDate`
     * half-way through September still leaves September selectable.
     *
     * Month mode also suppresses three surfaces that only have day semantics,
     * regardless of what you pass: the preset quick-selector (`showPresets`),
     * the free-text DD/MM/YYYY start/end inputs (`showDateInput`) and the
     * mobile drawer (`useDrawerOnMobile`), whose scroll-wheel picker has no
     * month-range mode. The desktop popover renders on mobile instead.
     *
     * Mirrors `SingleDatePicker`'s `granularity`, which additionally supports
     * `'year'`; a year *range* has no consumer and is deliberately absent here.
     */
    granularity?: 'day' | 'month'
    allowSingleDateSelection?: boolean
    isSingleDatePicker?: boolean
    disableFutureDates?: boolean
    disablePastDates?: boolean
    hideFutureDates?: boolean
    hidePastDates?: boolean
    customDisableDates?: CustomDateDisableFunction
    customRangeConfig?: CustomRangeConfig
    triggerElement?: ReactNode
    useDrawerOnMobile?: boolean
    skipQuickFiltersOnMobile?: boolean
    size?: DateRangePickerSize
    formatConfig?: DateFormatConfig
    triggerConfig?: TriggerConfig
    popoverConfig?: DateRangePickerPopoverConfig
    maxMenuHeight?: number
    showPreset?: boolean
    /**
     * IANA timezone string (e.g., "America/New_York", "Europe/London", "Asia/Tokyo")
     * When provided, all date/time operations use this timezone.
     * Presets like "yesterday" or "today" are calculated in this timezone.
     * Defaults to system timezone if not provided.
     * @example timezone="America/New_York"
     * @example timezone="Asia/Tokyo"
     * @see https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
     */
    timezone?: string
    maxYearOffset?: number
    /**
     * Renders custom content inside each calendar day cell — e.g. a
     * per-day badge (dispute counts). Day granularity only; it is ignored
     * when `granularity='month'` and on the mobile drawer, whose scroll
     * wheel picker has no day cells (the desktop popover renders instead
     * only when `useDrawerOnMobile` is disabled or month granularity is
     * active).
     *
     * Content is painted inside an absolutely-positioned overlay covering
     * the cell with `pointer-events: none`, so it can never change the
     * calendar's flow layout (month heights are precomputed for the
     * virtualized scroll) and it can never steal the cell's click/keyboard
     * semantics — opt back in per element (tooltips etc.) by setting
     * `pointer-events: auto` on it. Position freely within the overlay
     * (e.g. `top-right`); note the today-indicator dot already occupies
     * bottom-center, so offset badges away from it.
     *
     * The cell's `aria-label` is unchanged — day content is decorative
     * from the grid's a11y tree; attach your own labels/`aria-hidden` to
     * what you render.
     *
     * Not called for empty grid slots or hidden dates. Performance: the
     * render window holds roughly 3 months x 42 cells; memoize the
     * callback and keep per-date lookups O(1).
     */
    renderDay?: (day: RenderDayConfig) => ReactNode
    /**
     * Reports which calendar months are visible in the popover's scroll
     * viewport, deduped by month set. Fires on mount (the initial
     * scroll-to-selected month) and on scroll. Day granularity only; it
     * is ignored when `granularity='month'` and never fires on the mobile
     * drawer, which renders wheel pickers instead of the calendar grid.
     *
     * Use it to lazily fetch per-month data for `renderDay` instead of
     * tracking the scrolled-to month yourself.
     */
    onVisibleMonthsChange?: (months: CalendarMonth[]) => void
}

export type PresetItemProps = {
    preset: DateRangePreset
    isActive: boolean
    isCustomExpanded?: boolean
    onPresetSelect: (preset: DateRangePreset) => void
    onCustomToggle?: () => void
    setDrawerOpen?: (open: boolean) => void
    isDisabled?: boolean
}

export type ActionButtonsProps = {
    onCancel: () => void
    onApply: () => void
    isDisabled?: boolean
    isApplyDisabled?: boolean
    applyDisabledMessage?: string
    applyInlineError?: string
}

export type ScrollablePickerProps = {
    items: (string | number)[]
    selectedIndex: number
    onSelect: (index: number) => void
    isTimeColumn?: boolean
    columnId: string
    isDisabled?: boolean
}

export type DatePickerComponentProps = {
    selectedRange?: DateRange
    startTime?: string
    endTime?: string
    dateFormat: string
    handleStartTimeChange: (time: string) => void
    handleEndTimeChange: (time: string) => void
    setSelectedRange: (range: DateRange) => void
    setStartDate: (date: string) => void
    setEndDate: (date: string) => void
    isDisabled?: boolean
    disableFutureDates?: boolean
    disablePastDates?: boolean
    maxYearOffset?: number
}

export type MobileDrawerPresetsProps = {
    drawerOpen: boolean
    setDrawerOpen: (open: boolean) => void
    renderTrigger: () => React.ReactNode
    showPresets: boolean
    availablePresets: DateRangePreset[]
    activePreset: DateRangePreset
    selectedRange?: DateRange
    startTime?: string
    endTime?: string
    dateFormat: string
    handlePresetSelect: (preset: DateRangePreset) => void
    handleStartTimeChange: (time: string) => void
    handleEndTimeChange: (time: string) => void
    setSelectedRange: (range: DateRange) => void
    setStartDate: (date: string) => void
    setEndDate: (date: string) => void
    handleCancel: () => void
    handleApply: () => void
    showCustomDropdownOnly?: boolean
    isDisabled?: boolean
    isApplyDisabled?: boolean
    applyDisabledMessage?: string
    applyInlineError?: string
    disableFutureDates?: boolean
    disablePastDates?: boolean
    maxYearOffset?: number
}
