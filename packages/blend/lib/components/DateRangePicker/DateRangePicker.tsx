import React, { forwardRef, useState, useEffect, useCallback } from 'react'
import {
    DateRangePickerProps,
    DateRangePreset,
    DateRange,
    DateRangePickerSize,
    PresetSelectionData,
    RenderDayConfig,
    CalendarMonth,
} from './types'
import {
    formatDate,
    formatDateDisplay,
    handleDateInputChange,
    handleTimeChange,
    handleCalendarDateSelect,
    handlePresetSelection,
    formatTriggerDisplay,
    validateDateTimeRange,
    getRangeBoundsError,
    DateValidationResult,
    detectPresetFromRange,
    processCustomPresets,
    getFilteredPresets,
    validateCustomRangeConfig,
    getPresetLabelWithCustom,
    getPresetLabel,
    getTodayInTimezone,
    validateDateInput,
    isControlledDateRange,
    isValidDate,
} from './utils'
import { COMMON_MESSAGES } from '../../i18n/catalog/common.messages'
import { DATE_RANGE_PICKER_MESSAGES } from '../../i18n/catalog/dateRangePicker.messages'
import { useMessages } from '../../i18n/useMessages'
import CalendarGrid from './CalendarGrid'
import QuickRangeSelector from './QuickRangeSelector'
import TimeSelector from './TimeSelector'
import type { TimeSelectorHandle } from './TimeSelector'
import MobileDrawerPresets from './MobileDrawerPresets'
import ApplyError from './components/ApplyError'
import { CalendarTokenType } from './dateRangePicker.tokens'
import Block from '../Primitives/Block/Block'
import { PopoverV2, PopoverV2Align, PopoverV2Side } from '../PopoverV2'
import { InputSizeV2, TextInputV2 } from '../InputsV2/TextInputV2'
import PrimitiveText from '../Primitives/PrimitiveText/PrimitiveText'
import { ButtonV2, ButtonV2Size, ButtonV2Type } from '../ButtonV2'
import { TooltipV2 } from '../TooltipV2'
import { useBreakpoints } from '../../hooks/useBreakPoints'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import { useTheme } from '../../context'
import { renderPickerTrigger } from '../shared/datetime/PickerTrigger'
import MonthYearGrid from '../shared/datetime/MonthYearGrid'
import { nextMonthRange } from '../shared/datetime/granularity'

type DateInputsSectionProps = {
    startDate?: string
    endDate?: string
    startTime?: string
    endTime?: string
    showDateTimePicker: boolean
    isSingleDatePicker: boolean
    allowSingleDateSelection: boolean
    selectedRange?: DateRange
    startDateValidation: DateValidationResult
    endDateValidation: DateValidationResult
    onStartDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    onEndDateChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    onStartTimeChange: (time: string) => void
    onEndTimeChange: (time: string) => void
    calendarToken: CalendarTokenType
    disablePastDates: boolean
    disableFutureDates: boolean
    today: Date
    timezone?: string
    // Let the caller (handleApply) pull a just-typed-but-not-yet-blurred
    // time synchronously instead of racing the field's own debounce — see
    // TimeSelectorHandle.commitPendingInput's docs.
    startTimeSelectorRef?: React.RefObject<TimeSelectorHandle | null>
    endTimeSelectorRef?: React.RefObject<TimeSelectorHandle | null>
    onStartTimeValidityChange?: (isValid: boolean) => void
    onEndTimeValidityChange?: (isValid: boolean) => void
}

const DateInputsSection: React.FC<DateInputsSectionProps> = ({
    startDate,
    endDate,
    startTime,
    endTime,
    showDateTimePicker,
    isSingleDatePicker,
    allowSingleDateSelection,
    selectedRange,
    startDateValidation,
    endDateValidation,
    onStartDateChange,
    onEndDateChange,
    onStartTimeChange,
    onEndTimeChange,
    calendarToken,
    disablePastDates,
    disableFutureDates,
    today,
    timezone,
    startTimeSelectorRef,
    endTimeSelectorRef,
    onStartTimeValidityChange,
    onEndTimeValidityChange,
}) => {
    const { m } = useMessages(DATE_RANGE_PICKER_MESSAGES)
    const startDateId = React.useId()
    const endDateId = React.useId()
    const startTimeId = React.useId()
    const endTimeId = React.useId()

    return (
        <Block
            paddingX={calendarToken?.calendar?.header?.padding?.x}
            paddingY={calendarToken?.calendar?.header?.padding?.y}
        >
            <Block
                display="flex"
                flexDirection="column"
                gap={calendarToken?.calendar?.header?.dateInput?.gap}
            >
                <Block
                    display="flex"
                    gap={calendarToken?.calendar?.header?.dateInput?.gap}
                    alignItems="center"
                >
                    <PrimitiveText
                        as="label"
                        htmlFor={startDateId}
                        color={
                            calendarToken?.calendar?.header?.dateInput?.label
                                ?.color
                        }
                        fontWeight={
                            calendarToken?.calendar?.header?.dateInput?.label
                                ?.fontWeight
                        }
                        fontSize={
                            calendarToken?.calendar?.header?.dateInput?.label
                                ?.fontSize
                        }
                    >
                        {m('date-range-picker.label.start')}
                    </PrimitiveText>
                    <Block
                        display="flex"
                        alignItems="start"
                        gap={calendarToken?.calendar?.header?.dateInput?.gap}
                        width="100%"
                    >
                        <Block data-element="start-date-selector" flexGrow={1}>
                            <TextInputV2
                                id={startDateId}
                                label=""
                                // Not localized, deliberately: this is the pattern
                                // `handleDateInputChange` parses, not prose. Translating the hint
                                // while the parser still expects DD/MM/YYYY would mislead.
                                // Localized input parsing is an explicit non-goal of RFC 0008.
                                placeholder="DD/MM/YYYY"
                                value={startDate || ''}
                                onChange={onStartDateChange}
                                error={{
                                    show: !startDateValidation.isValid,
                                    message: startDateValidation.message,
                                }}
                                size={InputSizeV2.SM}
                                autoFocus={false}
                                aria-invalid={!startDateValidation.isValid}
                            />
                        </Block>
                        {showDateTimePicker && (
                            <TimeSelector
                                ref={startTimeSelectorRef}
                                id={startTimeId}
                                value={startTime || ''}
                                onChange={onStartTimeChange}
                                autoFocus={false}
                                disablePastDates={disablePastDates}
                                disableFutureDates={disableFutureDates}
                                today={today}
                                isStart={true}
                                selectedRange={selectedRange}
                                timezone={timezone}
                                onValidityChange={onStartTimeValidityChange}
                                aria-label={m(
                                    'date-range-picker.a11y.start-time'
                                )}
                            />
                        )}
                    </Block>
                </Block>

                {!isSingleDatePicker &&
                    selectedRange &&
                    (!allowSingleDateSelection ||
                        (allowSingleDateSelection &&
                            selectedRange.startDate.getTime() !==
                                selectedRange.endDate?.getTime())) && (
                        <Block
                            display="flex"
                            gap={
                                calendarToken?.calendar?.header?.dateInput?.gap
                            }
                            alignItems="center"
                        >
                            <PrimitiveText
                                as="label"
                                htmlFor={endDateId}
                                color={
                                    calendarToken?.calendar?.header?.dateInput
                                        ?.label?.color
                                }
                                fontWeight={
                                    calendarToken?.calendar?.header?.dateInput
                                        ?.label?.fontWeight
                                }
                                fontSize={
                                    calendarToken?.calendar?.header?.dateInput
                                        ?.label?.fontSize
                                }
                                style={{
                                    minWidth: '30.6px',
                                }}
                            >
                                {m('date-range-picker.label.end')}
                            </PrimitiveText>
                            <Block
                                display="flex"
                                alignItems="start"
                                gap={
                                    calendarToken?.calendar?.header?.dateInput
                                        ?.gap
                                }
                                width="100%"
                            >
                                <Block
                                    data-element="end-date-selector"
                                    flexGrow={1}
                                >
                                    <TextInputV2
                                        id={endDateId}
                                        label=""
                                        // Parse pattern, not prose -- see the start-date field above.
                                        placeholder="DD/MM/YYYY"
                                        value={endDate || ''}
                                        onChange={onEndDateChange}
                                        error={{
                                            show: !endDateValidation.isValid,
                                            message: endDateValidation.message,
                                        }}
                                        size={InputSizeV2.SM}
                                        autoFocus={false}
                                        aria-invalid={
                                            !endDateValidation.isValid
                                        }
                                    />
                                </Block>
                                {showDateTimePicker && (
                                    <TimeSelector
                                        ref={endTimeSelectorRef}
                                        id={endTimeId}
                                        value={endTime || ''}
                                        onChange={onEndTimeChange}
                                        autoFocus={false}
                                        disablePastDates={disablePastDates}
                                        disableFutureDates={disableFutureDates}
                                        today={today}
                                        isStart={false}
                                        selectedRange={selectedRange}
                                        timezone={timezone}
                                        onValidityChange={
                                            onEndTimeValidityChange
                                        }
                                        aria-label={m(
                                            'date-range-picker.a11y.end-time'
                                        )}
                                    />
                                )}
                            </Block>
                        </Block>
                    )}
            </Block>
        </Block>
    )
}

type CalendarSectionProps = {
    selectedRange: DateRange | undefined
    today: Date
    allowSingleDateSelection: boolean
    disableFutureDates: boolean
    disablePastDates: boolean
    hideFutureDates: boolean
    hidePastDates: boolean
    customDisableDates?: (date: Date, currentRange?: DateRange) => boolean
    customRangeConfig?: import('./types').CustomRangeConfig
    onDateSelect: (range: DateRange) => void
    showDateTimePicker: boolean
    timezone?: string
    isSingleDatePicker?: boolean
    maxYearOffset?: number
    minDate?: Date
    maxDate?: Date
    maxRangeDays?: number
    granularity?: 'day' | 'month'
    renderDay?: (day: RenderDayConfig) => React.ReactNode
    onVisibleMonthsChange?: (months: CalendarMonth[]) => void
}

const CalendarSection: React.FC<
    CalendarSectionProps & { resetScrollPosition?: number }
> = ({
    selectedRange,
    today,
    allowSingleDateSelection,
    disableFutureDates,
    disablePastDates,
    hideFutureDates,
    hidePastDates,
    customDisableDates,
    customRangeConfig,
    onDateSelect,
    showDateTimePicker,
    resetScrollPosition,
    timezone,
    isSingleDatePicker,
    maxYearOffset,
    minDate,
    maxDate,
    maxRangeDays,
    granularity = 'day',
    renderDay,
    onVisibleMonthsChange,
}) =>
    granularity === 'month' ? (
        <Block flexGrow={1} minHeight={0} overflow="auto">
            <MonthYearGrid
                granularity="month"
                selectedRange={selectedRange}
                // The grid only knows which month was clicked; turning that
                // into a start-or-end decision is range bookkeeping, and
                // `nextMonthRange` applies the same rules the day calendar
                // uses (later click closes the range, earlier click restarts).
                onSelect={(periodStart) =>
                    onDateSelect(
                        isSingleDatePicker
                            ? { startDate: periodStart }
                            : nextMonthRange(selectedRange, periodStart)
                    )
                }
                today={today}
                isRange={!isSingleDatePicker}
                timezone={timezone}
                disableFutureDates={disableFutureDates}
                disablePastDates={disablePastDates}
                hideFutureDates={hideFutureDates}
                hidePastDates={hidePastDates}
                customDisableDates={customDisableDates}
                resetScrollPosition={resetScrollPosition}
                maxYearOffset={maxYearOffset}
                minDate={minDate}
                maxDate={maxDate}
            />
        </Block>
    ) : (
        <Block flexGrow={1} minHeight={0} overflow="auto">
            <CalendarGrid
                selectedRange={selectedRange}
                onDateSelect={onDateSelect}
                today={today}
                allowSingleDateSelection={allowSingleDateSelection}
                disableFutureDates={disableFutureDates}
                disablePastDates={disablePastDates}
                hideFutureDates={hideFutureDates}
                hidePastDates={hidePastDates}
                customDisableDates={customDisableDates}
                customRangeConfig={customRangeConfig}
                showDateTimePicker={showDateTimePicker}
                resetScrollPosition={resetScrollPosition}
                timezone={timezone}
                isSingleDatePicker={isSingleDatePicker}
                maxYearOffset={maxYearOffset}
                minDate={minDate}
                maxDate={maxDate}
                maxRangeDays={maxRangeDays}
                renderDay={renderDay}
                onVisibleMonthsChange={onVisibleMonthsChange}
            />
        </Block>
    )

type FooterControlsProps = {
    onCancel: () => void
    onApply: () => void
    isApplyDisabled: boolean
    applyDisabledMessage?: string
    calendarToken: CalendarTokenType
}

// The desktop footer. `components/ActionButtons.tsx` is the mobile drawer's
// footer and renders "Apply Date"; this one renders "Apply". Both are live, so
// localizing only one left the desktop buttons in English.
const FooterControls: React.FC<FooterControlsProps> = ({
    onCancel,
    onApply,
    isApplyDisabled,
    applyDisabledMessage,
    calendarToken,
}) => {
    const { m } = useMessages(COMMON_MESSAGES)

    return (
        <Block
            display="flex"
            alignItems="center"
            justifyContent="flex-end"
            paddingX={calendarToken?.calendar?.footer?.padding?.x}
            paddingY={calendarToken?.calendar?.footer?.padding?.y}
            borderTop={calendarToken?.calendar?.footer?.borderTop}
        >
            <Block display="flex" gap={calendarToken?.calendar?.footer?.gap}>
                <ButtonV2
                    buttonType={ButtonV2Type.SECONDARY}
                    size={ButtonV2Size.SMALL}
                    onClick={onCancel}
                    text={m('common.action.cancel')}
                />
                {isApplyDisabled ? (
                    <TooltipV2 content={applyDisabledMessage || ''}>
                        <ButtonV2
                            buttonType={ButtonV2Type.PRIMARY}
                            size={ButtonV2Size.SMALL}
                            onClick={onApply}
                            text={m('common.action.apply')}
                            disabled={true}
                        />
                    </TooltipV2>
                ) : (
                    <ButtonV2
                        buttonType={ButtonV2Type.PRIMARY}
                        size={ButtonV2Size.SMALL}
                        onClick={onApply}
                        text={m('common.action.apply')}
                        disabled={false}
                    />
                )}
            </Block>
        </Block>
    )
}

const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
    (
        {
            value,
            onChange,
            onPresetSelection,
            showDateInput = true,
            showDateTimePicker = true,
            showPresets: shouldShowPresets = true,
            customPresets,
            isDisabled = false,
            dateFormat = 'dd/MM/yyyy',
            granularity = 'day',
            allowSingleDateSelection = false,
            isSingleDatePicker = false,
            disableFutureDates = false,
            disablePastDates = false,
            hideFutureDates = false,
            hidePastDates = false,
            customDisableDates,
            customRangeConfig,
            minDate,
            maxDate,
            maxRangeDays,
            triggerElement = null,
            useDrawerOnMobile = true,
            skipQuickFiltersOnMobile = false,
            size = DateRangePickerSize.MEDIUM,
            formatConfig,
            triggerConfig,
            popoverConfig,
            maxMenuHeight = 250,
            showPreset = false,
            timezone,
            maxYearOffset,
            renderDay,
            onVisibleMonthsChange,
        },
        ref
    ) => {
        const { m, mp, i18n, locale } = useMessages(DATE_RANGE_PICKER_MESSAGES)
        const [isOpen, setIsOpen] = useState(false)
        const [popoverKey, setPopoverKey] = useState(0)
        const [isQuickRangeOpen, setIsQuickRangeOpen] = useState(false)
        const [drawerOpen, setDrawerOpen] = useState(false)
        const calendarToken = useResponsiveTokens<CalendarTokenType>('CALENDAR')
        const { foundationTokens } = useTheme()
        const { innerWidth } = useBreakpoints()
        const isMobile = innerWidth < 1024

        // Month mode turns off the three surfaces that only make sense for
        // days: the presets are all day ranges, the DD/MM/YYYY text inputs
        // would let a keystroke produce a range that starts mid-month, and the
        // mobile drawer's scroll wheel has no month-range mode at all — so
        // mobile falls through to the same popover desktop uses. See the
        // `granularity` docs on `DateRangePickerProps`.
        const isMonthGranularity = granularity === 'month'
        const showPresets =
            shouldShowPresets && !isSingleDatePicker && !isMonthGranularity
        const showDateInputs = showDateInput && !isMonthGranularity
        const useDrawer = useDrawerOnMobile && !isMonthGranularity

        const [selectedRange, setSelectedRange] = useState<
            DateRange | undefined
        >(() => (isControlledDateRange(value) ? value : undefined))
        const lastExternalValueRef = React.useRef<{
            start: number | null
            end: number | null
            dateFormat: string
        } | null>(null)

        // See TimeSelectorHandle.commitPendingInput's docs (#1787): lets
        // handleApply pull a just-typed time synchronously instead of
        // reading the startTime/endTime state below, which can still be
        // one blur-debounce cycle stale if Apply is clicked immediately
        // after typing.
        const startTimeSelectorRef = React.useRef<TimeSelectorHandle>(null)
        const endTimeSelectorRef = React.useRef<TimeSelectorHandle>(null)
        const [isStartTimeValid, setIsStartTimeValid] = useState(true)
        const [isEndTimeValid, setIsEndTimeValid] = useState(true)

        const [activePreset, setActivePreset] = useState<DateRangePreset>(
            DateRangePreset.CUSTOM
        )

        const [startTime, setStartTime] = useState(
            selectedRange &&
                formatDate(selectedRange.startDate, 'HH:mm', timezone)
        )
        const [endTime, setEndTime] = useState(
            isSingleDatePicker
                ? undefined
                : selectedRange &&
                      selectedRange.endDate &&
                      formatDate(selectedRange.endDate, 'HH:mm', timezone)
        )

        const [startDate, setStartDate] = useState(
            selectedRange &&
                formatDate(selectedRange.startDate, dateFormat, timezone)
        )
        const [endDate, setEndDate] = useState(
            isSingleDatePicker
                ? undefined
                : selectedRange &&
                      selectedRange.endDate &&
                      formatDate(selectedRange.endDate, dateFormat, timezone)
        )

        const [typedStartDateValidation, setStartDateValidation] =
            useState<DateValidationResult>({ isValid: true, error: 'none' })
        const [typedEndDateValidation, setEndDateValidation] =
            useState<DateValidationResult>({
                isValid: isSingleDatePicker || !!selectedRange?.endDate,
                error:
                    isSingleDatePicker || selectedRange?.endDate
                        ? 'none'
                        : 'invalid-date',
            })

        const today = getTodayInTimezone(timezone)

        const presetConfigs = React.useMemo(() => {
            return processCustomPresets(customPresets)
        }, [customPresets])

        const availablePresets = React.useMemo(() => {
            return getFilteredPresets(
                presetConfigs,
                disableFutureDates,
                disablePastDates
            )
        }, [presetConfigs, disableFutureDates, disablePastDates])

        // Clearing a field leaves `selectedRange` on the old date, so an empty
        // field has to block Apply or it commits a date no longer shown.
        // Derived rather than stored, so refilling the field clears it.
        const emptyDateValidation: DateValidationResult = {
            isValid: false,
            error: 'invalid-date',
            message: m('date-range-picker.error.empty-date'),
        }
        const startDateValidation =
            startDate === '' ? emptyDateValidation : typedStartDateValidation
        const endDateValidation =
            endDate === '' ? emptyDateValidation : typedEndDateValidation

        // Calculate if apply button should be disabled and get validation message
        const applyButtonValidation = React.useMemo((): {
            isDisabled: boolean
            message?: string
            // Set when no single field shows the problem itself.
            inlineError?: string
        } => {
            // Check if date header are invalid
            if (!startDateValidation.isValid) {
                return {
                    isDisabled: true,
                    message:
                        startDateValidation.message || 'Invalid start date',
                }
            }

            if (!isSingleDatePicker && !endDateValidation.isValid) {
                return {
                    isDisabled: true,
                    message: endDateValidation.message || 'Invalid end date',
                }
            }

            // Check if we have valid dates
            if (isSingleDatePicker && !selectedRange) {
                return {
                    isDisabled: true,
                    message: 'Please select start date',
                }
            } else if (
                !isSingleDatePicker &&
                (!selectedRange || !selectedRange.endDate)
            ) {
                return {
                    isDisabled: true,
                    message: 'Please select both start and end dates',
                }
            }

            if (!isStartTimeValid || (!isSingleDatePicker && !isEndTimeValid)) {
                return {
                    isDisabled: true,
                    message: m('date-range-picker.error.invalid-time'),
                }
            }

            // Before the bounds: a reversed range is the wrong order, not too long.
            if (
                !validateDateTimeRange(
                    selectedRange as DateRange,
                    isSingleDatePicker
                ).isValid
            ) {
                const message = m('date-range-picker.error.end-before-start')
                return { isDisabled: true, message, inlineError: message }
            }

            // Month ranges only come from the month grid, which compares the
            // bounds by month: a mid-month `minDate` keeps its month selectable.
            const boundsError = isMonthGranularity
                ? null
                : getRangeBoundsError(
                      selectedRange as DateRange,
                      minDate,
                      maxDate,
                      isSingleDatePicker ? undefined : maxRangeDays,
                      timezone,
                      isControlledDateRange(value) ? value : undefined
                  )
            if (boundsError) {
                const message =
                    boundsError === 'max-range-days'
                        ? mp(
                              'date-range-picker.error.max-range-days',
                              maxRangeDays ?? 0
                          )
                        : m(`date-range-picker.error.${boundsError}`)
                return { isDisabled: true, message, inlineError: message }
            }

            return { isDisabled: false }
        }, [
            selectedRange,
            startDateValidation,
            endDateValidation,
            allowSingleDateSelection,
            isSingleDatePicker,
            isStartTimeValid,
            isEndTimeValid,
            isMonthGranularity,
            timezone,
            value,
            minDate,
            maxDate,
            maxRangeDays,
            m,
            mp,
        ])

        const isApplyDisabled = applyButtonValidation.isDisabled

        const resetValues = useCallback(
            (dateRangeObj?: DateRange) => {
                const normalizedRange = isControlledDateRange(dateRangeObj)
                    ? dateRangeObj
                    : undefined

                setSelectedRange(normalizedRange)
                setActivePreset(
                    normalizedRange
                        ? detectPresetFromRange(
                              normalizedRange,
                              timezone,
                              presetConfigs
                          )
                        : DateRangePreset.CUSTOM
                )
                setStartDate(
                    normalizedRange &&
                        formatDate(
                            normalizedRange.startDate,
                            dateFormat,
                            timezone
                        )
                )
                if (normalizedRange?.endDate) {
                    setEndDate(
                        formatDate(
                            normalizedRange.endDate,
                            dateFormat,
                            timezone
                        )
                    )
                } else if (!normalizedRange) {
                    setEndDate(undefined)
                }
                setStartTime(
                    normalizedRange &&
                        formatDate(normalizedRange.startDate, 'HH:mm', timezone)
                )
                if (normalizedRange?.endDate) {
                    setEndTime(
                        formatDate(normalizedRange.endDate, 'HH:mm', timezone)
                    )
                } else if (!normalizedRange) {
                    setEndTime(undefined)
                }
                setStartDateValidation({ isValid: true, error: 'none' })
                setEndDateValidation({
                    isValid: true,
                    error: 'none',
                })
            },
            [timezone, dateFormat, presetConfigs]
        )

        useEffect(() => {
            if (!isControlledDateRange(value)) {
                if (lastExternalValueRef.current !== null) {
                    lastExternalValueRef.current = null
                    resetValues(undefined)
                }
                return
            }

            const nextSignature = {
                start: value.startDate.getTime(),
                end:
                    value.endDate && isValidDate(value.endDate)
                        ? value.endDate.getTime()
                        : null,
                dateFormat,
            }

            const prevSignature = lastExternalValueRef.current
            const hasRangeChanged =
                !prevSignature ||
                prevSignature.start !== nextSignature.start ||
                prevSignature.end !== nextSignature.end
            const hasFormatChanged =
                !prevSignature || prevSignature.dateFormat !== dateFormat

            if (!hasRangeChanged && !hasFormatChanged) {
                return
            }

            lastExternalValueRef.current = nextSignature

            resetValues(value)
        }, [value, isOpen, dateFormat, timezone, resetValues])

        const handleDateSelect = useCallback(
            (range: DateRange) => {
                setSelectedRange(range)
                setStartTime(formatDate(range.startDate, 'HH:mm', timezone))
                if (!isSingleDatePicker)
                    setEndTime(
                        range.endDate &&
                            formatDate(range.endDate, 'HH:mm', timezone)
                    )

                setStartDate(formatDate(range.startDate, dateFormat, timezone))
                const startDateValidation = validateDateInput(
                    formatDate(range.startDate, dateFormat, timezone),
                    dateFormat,
                    disableFutureDates,
                    disablePastDates,
                    timezone
                )

                setStartDateValidation(startDateValidation)
                setEndDateValidation({ isValid: true, error: 'none' })
                if (!isSingleDatePicker)
                    setEndDate(
                        range.endDate &&
                            formatDate(range.endDate, dateFormat, timezone)
                    )
                const endDateValidation =
                    range.endDate &&
                    validateDateInput(
                        formatDate(range.endDate, dateFormat, timezone),
                        dateFormat,
                        disableFutureDates,
                        disablePastDates,
                        timezone
                    )

                if (endDateValidation) setEndDateValidation(endDateValidation)
            },
            [dateFormat, timezone]
        )

        useEffect(() => {
            if (customRangeConfig) {
                const validation = validateCustomRangeConfig(customRangeConfig)
                if (!validation.isValid) {
                    console.warn(
                        'DateRangePicker: Invalid customRangeConfig:',
                        validation.error
                    )
                }
            }
        }, [customRangeConfig])

        const handlePresetSelect = useCallback(
            (preset: DateRangePreset) => {
                if (isSingleDatePicker) return
                const result = handlePresetSelection(
                    preset,
                    dateFormat,
                    timezone
                )
                if (!result) return
                setSelectedRange(result.updatedRange)
                setActivePreset(preset)
                setStartDate(result.formattedStartDate)
                setEndDate(result.formattedEndDate)
                setStartTime(result.formattedStartTime)
                setEndTime(result.formattedEndTime)
                setStartDateValidation({ isValid: true, error: 'none' })
                setEndDateValidation({ isValid: true, error: 'none' })

                // Trigger preset selection callback if provided
                if (onPresetSelection && preset !== DateRangePreset.CUSTOM) {
                    const presetSelectionData: PresetSelectionData = {
                        preset,
                        label: getPresetLabelWithCustom(
                            preset,
                            presetConfigs,
                            i18n
                        ),
                        dateRange: result.updatedRange,
                        formattedStartDate: result.formattedStartDate,
                        formattedEndDate: result.formattedEndDate,
                        formattedStartTime: result.formattedStartTime,
                        formattedEndTime: result.formattedEndTime,
                    }
                    onPresetSelection(presetSelectionData)
                }

                // For presets, immediately update the committed value (different from calendar selection)
                if (preset !== DateRangePreset.CUSTOM) {
                    onChange?.(result.updatedRange)

                    if (showPreset) {
                        setIsQuickRangeOpen(false)
                        setIsOpen(false)
                        setDrawerOpen(false)
                        setPopoverKey((prev) => prev + 1)
                    }
                }
            },
            [
                dateFormat,
                onChange,
                showPreset,
                onPresetSelection,
                presetConfigs,
                timezone,
            ]
        )

        const handleStartDateChange = useCallback(
            (value: string) => {
                const result = handleDateInputChange(
                    value,
                    dateFormat,
                    selectedRange,
                    startTime,
                    true,
                    disableFutureDates || hideFutureDates,
                    disablePastDates || hidePastDates,
                    timezone
                )
                setStartDate(result.formattedValue)
                setStartDateValidation(result.validation)

                if (result.updatedRange) {
                    setSelectedRange(result.updatedRange)
                    setStartTime(
                        formatDate(
                            result.updatedRange.startDate,
                            'HH:mm',
                            timezone
                        )
                    )
                }
            },
            [
                selectedRange,
                startTime,
                dateFormat,
                disableFutureDates,
                disablePastDates,
                hideFutureDates,
                hidePastDates,
                timezone,
            ]
        )

        const handleEndDateChange = useCallback(
            (value: string) => {
                if (isSingleDatePicker) return
                const result = handleDateInputChange(
                    value,
                    dateFormat,
                    selectedRange,
                    endTime,
                    false,
                    disableFutureDates || hideFutureDates,
                    disablePastDates || hidePastDates,
                    timezone
                )
                setEndDate(result.formattedValue)
                setEndDateValidation(result.validation)

                if (result.updatedRange && result.updatedRange.endDate) {
                    setSelectedRange(result.updatedRange)
                    setEndTime(
                        formatDate(
                            result.updatedRange.endDate,
                            'HH:mm',
                            timezone
                        )
                    )
                }
            },
            [
                selectedRange,
                endTime,
                dateFormat,
                disableFutureDates,
                disablePastDates,
                hideFutureDates,
                hidePastDates,
                timezone,
            ]
        )

        const handleStartTimeChange = useCallback(
            (time: string) => {
                if (!selectedRange) return
                setStartTime(time)
                const updatedRange = handleTimeChange(
                    time,
                    selectedRange,
                    timezone,
                    true
                )
                setSelectedRange(updatedRange)
            },
            [selectedRange, timezone]
        )

        const handleEndTimeChange = useCallback(
            (time: string) => {
                if (isSingleDatePicker || !selectedRange) return
                setEndTime(time)
                const updatedRange = handleTimeChange(
                    time,
                    selectedRange,
                    timezone,
                    false
                )
                setSelectedRange(updatedRange)
            },
            [selectedRange, timezone]
        )

        const handleApply = useCallback(() => {
            // An invalid typed time flushes as `undefined` below and would fall
            // back to the old one, so never rely on the button alone.
            if (isApplyDisabled) return

            // Clicking Apply blurs whichever time field was focused, but
            // that field's own blur handler debounces its commit by 150ms
            // (see TimeSelector's handleInputBlur) to coexist with its
            // dropdown's click-vs-blur race. Reading `startTime`/`endTime`
            // state here would still see the pre-edit value in that window
            // — flushing each field synchronously first closes it (#1787).
            const flushedStartTime =
                startTimeSelectorRef.current?.commitPendingInput()
            const flushedEndTime =
                endTimeSelectorRef.current?.commitPendingInput()
            const effectiveStartTime = flushedStartTime ?? startTime
            const effectiveEndTime = flushedEndTime ?? endTime

            if (
                !effectiveStartTime ||
                !selectedRange ||
                (!isSingleDatePicker &&
                    (!effectiveEndTime || !selectedRange.endDate))
            )
                return

            // Apply time from time selectors to the selected range
            const result = handleCalendarDateSelect(
                selectedRange,
                effectiveStartTime,
                dateFormat,
                timezone,
                effectiveEndTime
            )

            // Update the input fields to match the applied range
            setStartDate(result.formattedStartDate)
            if (!isSingleDatePicker) setEndDate(result.formattedEndDate)
            onChange?.(result.updatedRange)
            setIsOpen(false)
            setDrawerOpen(false)
            setPopoverKey((prev) => prev + 1)
        }, [
            selectedRange,
            startTime,
            endTime,
            isSingleDatePicker,
            dateFormat,
            onChange,
            timezone,
            isApplyDisabled,
        ])

        const handleCancel = useCallback(() => {
            resetValues(value)

            setIsOpen(false)
            setDrawerOpen(false)
            setPopoverKey((prev) => prev + 1)
        }, [value, timezone, resetValues])

        useEffect(() => {
            if (isDisabled) {
                setIsOpen(false)
                setIsQuickRangeOpen(false)
            }
        }, [isDisabled, isOpen])

        const handleDateSelectCallback = useCallback(handleDateSelect, [
            handleDateSelect,
        ])
        const handleStartTimeChangeCallback = useCallback(
            handleStartTimeChange,
            [handleStartTimeChange]
        )
        const handleEndTimeChangeCallback = useCallback(handleEndTimeChange, [
            handleEndTimeChange,
        ])
        const handleStartDateChangeCallback = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => {
                handleStartDateChange(e.target.value)
            },
            [handleStartDateChange]
        )
        const handleEndDateChangeCallback = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => {
                if (isSingleDatePicker) return
                handleEndDateChange(e.target.value)
            },
            [handleEndDateChange]
        )

        const renderTrigger = () => {
            // Use the committed value (value prop) for trigger display, not the selectedRange
            const displayRange = value

            // The caller-supplied-element branch returns before any formatting
            // ran in the original inline implementation. Keep it that way: a
            // consumer's `formatConfig.customFormat` must not be invoked (and
            // must not be able to throw) when it owns the trigger markup.
            const usesCustomElement =
                !triggerConfig?.renderTrigger &&
                Boolean(triggerConfig?.element || triggerElement)

            // A month range is two month names, not two timestamps:
            // `formatDateDisplay` would render "Sep 1, 2025, 12:00 AM - Sep 30,
            // 2025, 12:00 AM" for what the user picked as "September".
            const formatMonthRangeDisplay = (
                range: DateRange | undefined
            ): string => {
                if (!range?.startDate) {
                    return m('date-range-picker.placeholder.select-month-range')
                }

                const options: Intl.DateTimeFormatOptions = {
                    month: 'short',
                    year: 'numeric',
                    ...(timezone && { timeZone: timezone }),
                }
                const startStr = range.startDate.toLocaleDateString(
                    locale,
                    options
                )
                if (!range.endDate) return startStr

                const endStr = range.endDate.toLocaleDateString(locale, options)
                return startStr === endStr
                    ? startStr
                    : `${startStr} - ${endStr}`
            }

            const displayText = usesCustomElement
                ? ''
                : formatConfig
                  ? formatTriggerDisplay(
                        displayRange,
                        formatConfig,
                        isSingleDatePicker,
                        triggerConfig?.placeholder,
                        timezone,
                        i18n
                    )
                  : isMonthGranularity
                    ? formatMonthRangeDisplay(displayRange)
                    : formatDateDisplay(
                          displayRange,
                          allowSingleDateSelection,
                          timezone,
                          isSingleDatePicker,
                          i18n
                      )

            const formatMobileDateRange = (
                range: DateRange | undefined
            ): string => {
                if (formatConfig) {
                    return formatTriggerDisplay(
                        range,
                        formatConfig,
                        isSingleDatePicker,
                        m(
                            isSingleDatePicker
                                ? 'date-range-picker.placeholder.select-date'
                                : 'date-range-picker.placeholder.select-dates'
                        ),
                        timezone,
                        i18n
                    )
                }

                const formatOptions: Intl.DateTimeFormatOptions = {
                    month: 'short',
                    day: 'numeric',
                    year: '2-digit',
                    ...(timezone && { timeZone: timezone }),
                }

                const startStr = range
                    ? range.startDate.toLocaleDateString(locale, formatOptions)
                    : ''
                const endStr = range?.endDate
                    ? range.endDate.toLocaleDateString(locale, formatOptions)
                    : ''

                if (
                    range &&
                    (!range.endDate ||
                        range.startDate.getTime() === range.endDate.getTime())
                ) {
                    return startStr
                } else if (!range) {
                    return m(
                        isSingleDatePicker
                            ? 'date-range-picker.placeholder.select-date'
                            : 'date-range-picker.placeholder.select-dates'
                    )
                }

                return `${startStr} - ${endStr}`
            }

            return renderPickerTrigger({
                displayText,
                mobileText:
                    isMobile && useDrawer
                        ? formatMobileDateRange(displayRange)
                        : undefined,
                displayRange,
                isOpen,
                isDisabled,
                size,
                calendarToken,
                foundationTokens,
                hasQuickSelector: showPresets,
                triggerConfig,
                triggerElement,
                isMobileDrawer: isMobile && useDrawer,
                onToggle: () => setIsOpen(!isOpen),
                onMobileOpen: () => setDrawerOpen(true),
                ariaLabel: `Date range picker, ${displayText || 'Select date range'}`,
                dataDatePicker: 'dateRangePicker-Filter',
            })
        }

        if (isMobile && useDrawer) {
            const getMobilePresets = () => {
                const presetsWithCustom = [...availablePresets]
                if (!presetsWithCustom.includes(DateRangePreset.CUSTOM)) {
                    presetsWithCustom.push(DateRangePreset.CUSTOM)
                }
                return presetsWithCustom
            }

            return (
                <Block ref={ref} display="flex" width="100%">
                    <MobileDrawerPresets
                        drawerOpen={drawerOpen}
                        setDrawerOpen={setDrawerOpen}
                        renderTrigger={renderTrigger}
                        showPresets={showPresets && !skipQuickFiltersOnMobile}
                        availablePresets={getMobilePresets()}
                        activePreset={activePreset}
                        selectedRange={selectedRange}
                        startTime={startTime}
                        endTime={endTime}
                        dateFormat={dateFormat}
                        handlePresetSelect={handlePresetSelect}
                        handleStartTimeChange={handleStartTimeChange}
                        handleEndTimeChange={handleEndTimeChange}
                        setSelectedRange={setSelectedRange}
                        setStartDate={setStartDate}
                        setEndDate={setEndDate}
                        handleCancel={handleCancel}
                        handleApply={handleApply}
                        showCustomDropdownOnly={
                            !showPresets || skipQuickFiltersOnMobile
                        }
                        isApplyDisabled={isApplyDisabled}
                        applyDisabledMessage={applyButtonValidation.message}
                        applyInlineError={applyButtonValidation.inlineError}
                        disableFutureDates={disableFutureDates}
                        disablePastDates={disablePastDates}
                        maxYearOffset={maxYearOffset}
                    />
                </Block>
            )
        }

        // Check if custom trigger is being used
        const hasCustomTrigger = !!(
            triggerConfig?.renderTrigger ||
            triggerConfig?.element ||
            triggerElement
        )

        if (showPreset && showPresets) {
            return (
                <Block ref={ref} display="flex">
                    <QuickRangeSelector
                        isOpen={isQuickRangeOpen}
                        onToggle={() =>
                            !isDisabled &&
                            setIsQuickRangeOpen(!isQuickRangeOpen)
                        }
                        activePreset={activePreset}
                        onPresetSelect={handlePresetSelect}
                        excludeCustom={true}
                        customPresets={presetConfigs}
                        disableFutureDates={disableFutureDates}
                        disablePastDates={disablePastDates}
                        isDisabled={isDisabled}
                        size={size}
                        maxMenuHeight={maxMenuHeight}
                        isStandalone={true}
                        calendarToken={calendarToken}
                    />
                </Block>
            )
        }

        return (
            <Block
                // Not localized on purpose: this is a DOM identifier that
                // consumer selectors and analytics match on, so it must stay
                // locale-stable.
                data-datepicker={getPresetLabel(activePreset) || 'datepicker'}
                ref={ref}
                display="flex"
                width="100%"
            >
                {showPresets && !hasCustomTrigger && (
                    <QuickRangeSelector
                        isOpen={isQuickRangeOpen}
                        onToggle={() =>
                            !isDisabled &&
                            setIsQuickRangeOpen(!isQuickRangeOpen)
                        }
                        activePreset={activePreset}
                        onPresetSelect={handlePresetSelect}
                        excludeCustom={true}
                        customPresets={presetConfigs}
                        disableFutureDates={disableFutureDates}
                        disablePastDates={disablePastDates}
                        isDisabled={isDisabled}
                        size={size}
                        maxMenuHeight={maxMenuHeight}
                        calendarToken={calendarToken}
                    />
                )}

                <PopoverV2
                    key={popoverKey}
                    open={isOpen}
                    onOpenChange={(open) => {
                        setIsOpen(open)
                    }}
                    trigger={renderTrigger()}
                    side={
                        (popoverConfig?.side as PopoverV2Side) ||
                        PopoverV2Side.BOTTOM
                    }
                    align={
                        (popoverConfig?.align as PopoverV2Align) ||
                        PopoverV2Align.START
                    }
                    sideOffset={popoverConfig?.sideOffset ?? 4}
                    shadow="sm"
                    useDrawerOnMobile={useDrawer}
                >
                    <Block
                        style={{
                            ...calendarToken.calendar,
                        }}
                        maxHeight="var(--radix-popper-available-height)"
                        display="flex"
                        flexDirection="column"
                        overflow="hidden"
                    >
                        {showDateInputs && (
                            <DateInputsSection
                                startDate={startDate}
                                endDate={endDate}
                                startTime={startTime}
                                endTime={endTime}
                                showDateTimePicker={showDateTimePicker}
                                isSingleDatePicker={isSingleDatePicker}
                                allowSingleDateSelection={
                                    allowSingleDateSelection
                                }
                                selectedRange={selectedRange}
                                startDateValidation={startDateValidation}
                                endDateValidation={endDateValidation}
                                onStartDateChange={
                                    handleStartDateChangeCallback
                                }
                                onEndDateChange={handleEndDateChangeCallback}
                                onStartTimeChange={
                                    handleStartTimeChangeCallback
                                }
                                onEndTimeChange={handleEndTimeChangeCallback}
                                calendarToken={calendarToken}
                                disablePastDates={disablePastDates}
                                disableFutureDates={disableFutureDates}
                                today={today}
                                timezone={timezone}
                                startTimeSelectorRef={startTimeSelectorRef}
                                endTimeSelectorRef={endTimeSelectorRef}
                                onStartTimeValidityChange={setIsStartTimeValid}
                                onEndTimeValidityChange={setIsEndTimeValid}
                            />
                        )}

                        <CalendarSection
                            selectedRange={selectedRange}
                            today={today}
                            allowSingleDateSelection={allowSingleDateSelection}
                            disableFutureDates={disableFutureDates}
                            disablePastDates={disablePastDates}
                            hideFutureDates={hideFutureDates}
                            hidePastDates={hidePastDates}
                            customDisableDates={customDisableDates}
                            customRangeConfig={customRangeConfig}
                            onDateSelect={handleDateSelectCallback}
                            showDateTimePicker={showDateTimePicker}
                            resetScrollPosition={popoverKey}
                            timezone={timezone}
                            isSingleDatePicker={isSingleDatePicker}
                            maxYearOffset={maxYearOffset}
                            minDate={minDate}
                            maxDate={maxDate}
                            maxRangeDays={maxRangeDays}
                            granularity={granularity}
                            renderDay={renderDay}
                            onVisibleMonthsChange={onVisibleMonthsChange}
                        />

                        <ApplyError
                            message={applyButtonValidation.inlineError}
                            paddingX={
                                calendarToken?.calendar?.footer?.padding?.x
                            }
                            paddingY={
                                calendarToken?.calendar?.footer?.padding?.y
                            }
                        />
                        <FooterControls
                            onCancel={handleCancel}
                            onApply={handleApply}
                            isApplyDisabled={isApplyDisabled}
                            applyDisabledMessage={applyButtonValidation.message}
                            calendarToken={calendarToken}
                        />
                    </Block>
                </PopoverV2>
            </Block>
        )
    }
)

DateRangePicker.displayName = 'DateRangePicker'

export default DateRangePicker
