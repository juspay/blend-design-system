/**
 * Node-safe entrypoint for non-UI consumers (CLI / token-engine).
 *
 * This entry intentionally avoids importing any CSS or runtime UI code.
 * Consumers that need styles should import `@juspay/blend-design-system/style.css`.
 */

export { Theme } from './context/theme.enum'

export { default as FOUNDATION_THEME } from './tokens/theme.token'
export type { FoundationTokenType } from './tokens/theme.token'

// Breakpoint shape and thresholds — needed by native consumers to index
// responsive tokens and to resolve the active breakpoint themselves.
export type { BreakpointType } from './breakpoints/breakPoints'
export { BREAKPOINTS } from './breakpoints/breakPoints'

// Deep-merge for component token overrides. Native (`@juspay/blend-native`)
// resolves tokens outside React and must apply overrides with exactly the
// same semantics as `ThemeProvider` does on web. Imported from the leaf
// module, not `initComponentTokens`, which barrel-imports React components.
export { mergeTokenTree } from './context/mergeTokenTree'

export { getButtonV2Tokens } from './components/ButtonV2/buttonV2.tokens'
export type {
    ButtonV2TokensType,
    ResponsiveButtonV2Tokens,
} from './components/ButtonV2/buttonV2.tokens'
export { getAccordionV2Tokens } from './components/AccordionV2/accordionV2.tokens'
export type {
    AccordionV2TokensType,
    ResponsiveAccordionV2Tokens,
    AccordionV2State,
} from './components/AccordionV2/accordionV2.tokens.types'
export { getAlertV2Tokens } from './components/AlertV2/alertV2.tokens'
export type {
    AlertV2TokensType,
    ResponsiveAlertV2Tokens,
} from './components/AlertV2/alertV2.tokens'
export { getAvatarV2Tokens } from './components/AvatarV2/avatarV2.tokens'
export type {
    AvatarV2TokensType,
    ResponsiveAvatarV2Tokens,
} from './components/AvatarV2/avatarV2.tokens'
// Pure string/hash helpers shared with the native Avatar — exporting them
// beats duplicating the fallback-color palette. No React, no DOM at runtime.
export {
    getInitialsFromText,
    getColorFromText,
    DEFAULT_FALLBACK_COLOR,
} from './components/AvatarV2/avatarV2.utils'
export { getAvatarGroupTokens } from './components/AvatarGroup/avatarGroup.tokens'
export type {
    AvatarGroupTokensType,
    ResponsiveAvatarGroupTokens,
} from './components/AvatarGroup/avatarGroup.tokens'
export { getBreadcrumbV2Tokens } from './components/BreadcrumbV2/breadcrumbV2.tokens'
export type {
    BreadcrumbV2TokensType,
    ResponsiveBreadcrumbV2Tokens,
} from './components/BreadcrumbV2/breadcrumbV2.tokens'
export type {
    BreadcrumbBaseProps,
    BreadcrumbBaseItemType,
} from './components/BreadcrumbV2/breadcrumbV2.types'
export { getCardV2Tokens } from './components/CardV2/cardV2.tokens'
export type {
    CardV2TokensType,
    ResponsiveCardV2Tokens,
} from './components/CardV2/cardV2.tokens'
export { getChartV2Tokens } from './components/ChartsV2/chartV2.tokens'
export { getCheckboxV2Tokens } from './components/SelectorV2/CheckboxV2/checkboxV2.tokens'
export type {
    CheckboxV2TokensType,
    ResponsiveCheckboxV2Tokens,
} from './components/SelectorV2/CheckboxV2/checkboxV2.tokens.types'
export { getCodeEditorV2Tokens } from './components/CodeEditorV2/codeEditorV2.tokens'
export { getKeyValuePairV2Tokens } from './components/KeyValuePairV2/keyValuePairV2.tokens'
export type {
    KeyValuePairV2TokensType,
    ResponsiveKeyValuePairV2Tokens,
} from './components/KeyValuePairV2/keyValuePairV2.tokens.types'
export { getMenuV2Tokens } from './components/MenuV2/menuV2.tokens'
export type {
    MenuV2TokensType,
    ResponsiveMenuV2TokensType,
} from './components/MenuV2/menuV2.tokens.types'
export {
    MenuV2Alignment,
    MenuV2Side,
    MenuV2ItemVariant,
    MenuV2ItemActionType,
} from './components/MenuV2/menuV2.types'
export type {
    MenuV2ItemType,
    MenuV2GroupType,
    MenuV2ItemLabel,
    MenuV2Props,
} from './components/MenuV2/menuV2.types'
export type { MenuV2SearchSortFn } from './components/MenuV2/menuV2.types'
export type { MenuV2FlatRow } from './components/MenuV2/menuV2.utils'
export {
    defaultSearchSortFn,
    filterMenuV2Groups,
    flattenMenuV2Groups,
} from './components/MenuV2/menuV2.utils'

export { getModalV2Tokens } from './components/ModalV2/modalV2.tokens'
export type { ModalV2TokensType } from './components/ModalV2/modalV2.tokens.types'
export type { ModalBaseProps } from './components/ModalV2/modalV2.base.types'

export { getDrawerV2Tokens } from './components/DrawerV2/drawerV2.tokens'
export type {
    DrawerV2Direction,
    DrawerV2TokensType,
    ResponsiveDrawerV2Tokens,
} from './components/DrawerV2/drawerV2.tokens.types'

export { getMultiSelectV2Tokens } from './components/MultiSelectV2/multiSelectV2.tokens'
export type {
    MultiSelectV2TokensType,
    ResponsiveMultiSelectV2Tokens,
} from './components/MultiSelectV2/multiSelectV2.tokens.types'
export { MultiSelectV2SelectionTagType } from './components/MultiSelectV2/multiSelectV2.types'
export type {
    MultiSelectV2ItemType,
    MultiSelectV2GroupType,
    MultiSelectV2Props,
} from './components/MultiSelectV2/multiSelectV2.types'
export { getPopoverV2Tokens } from './components/PopoverV2/popoverV2.token'
export type { PopoverV2TokenType } from './components/PopoverV2/popoverV2.tokens.types'
export {
    PopoverV2Size,
    PopoverV2Side,
    PopoverV2Align,
} from './components/PopoverV2/popoverV2.base.types'
export type { PopoverBaseProps } from './components/PopoverV2/popoverV2.base.types'
export { getProgressBarV2Tokens } from './components/ProgressBarV2/progressBarV2.tokens'
export type {
    ProgressBarV2TokenType,
    ResponsiveProgressBarV2Tokens,
} from './components/ProgressBarV2/progressBarV2.tokens.types'
export { getSpinnerTokens } from './components/Spinner/spinner.tokens'
export type {
    SpinnerTokensType,
    ResponsiveSpinnerTokens,
    SpinnerSize,
    SpinnerColor,
} from './components/Spinner/spinner.tokens.types'
export { getEmptyStateTokens } from './components/EmptyState/emptyState.tokens'
export { getRadioV2Tokens } from './components/SelectorV2/RadioV2/radioV2.tokens'
export type {
    RadioV2TokensType,
    ResponsiveRadioV2Tokens,
    RadioV2IndicatorState,
} from './components/SelectorV2/RadioV2/radioV2.tokens.types'
export { getSingleSelectV2Tokens } from './components/SingleSelectV2/singleSelectV2.tokens'
export type {
    SingleSelectV2TokensType,
    ResponsiveSingleSelectV2Tokens,
    SingleSelectV2MenuItemTokensType,
} from './components/SingleSelectV2/singleSelectV2.tokens.types'
export type {
    SingleSelectV2ItemType,
    SingleSelectV2GroupType,
    SingleSelectV2Props,
    SelectV2MenuDimensions,
    SelectV2TriggerDimensions,
    SelectV2MenuPosition,
    SelectV2ErrorState,
    SelectV2SearchConfig,
} from './components/SingleSelectV2/singleSelectV2.types'
export { getSwitchV2Tokens } from './components/SelectorV2/SwitchV2/switchV2.tokens'
export type {
    SwitchV2TokensType,
    ResponsiveSwitchV2Tokens,
    SwitchV2Variant,
} from './components/SelectorV2/SwitchV2/switchV2.tokens.types'
export { getSnackbarV2Tokens } from './components/SnackbarV2/snackbarV2.tokens'
export type {
    SnackbarV2TokensType,
    ResponsiveSnackbarV2Tokens,
} from './components/SnackbarV2/snackbarV2.tokens.types'
export { getStatCardV2Tokens } from './components/StatCardV2/statcardV2.tokens'
export type {
    StatCardV2TokensType,
    ResponsiveStatCardV2Tokens,
} from './components/StatCardV2/statcardV2.tokens.types'
export {
    StatCardV2Variant,
    StatCardV2ChangeType,
} from './components/StatCardV2/statcardV2.tokens.types'
export { StatCardV2ArrowDirection } from './components/StatCardV2/statcardV2.types'
export type {
    ChartV2TokensType,
    ResponsiveChartV2Tokens,
} from './components/ChartsV2/chartV2.tokens.types'
export { getTabsV2Tokens } from './components/TabsV2/tabsV2.tokens'
export type {
    TabsV2TokensType,
    ResponsiveTabsV2Tokens,
} from './components/TabsV2/tabsV2.tokens.types'
export { getTagV2Tokens } from './components/TagV2/tagV2.tokens'
export type {
    TagV2TokensType,
    ResponsiveTagV2Tokens,
} from './components/TagV2/tagV2.tokens'
export { getTextAreaV2Tokens } from './components/InputsV2/TextAreaV2/TextAreaV2.tokens'
export type {
    TextAreaV2TokensType,
    ResponsiveTextAreaV2Tokens,
} from './components/InputsV2/TextAreaV2/TextAreaV2.tokens.types'
export { getNumberInputV2Tokens } from './components/InputsV2/NumberInputV2/numberInputV2.tokens'
export type {
    NumberInputV2TokensType,
    ResponsiveNumberInputV2Tokens,
} from './components/InputsV2/NumberInputV2/numberInputV2.tokens.types'
export { getSearchInputV2Tokens } from './components/InputsV2/SearchInputV2/SearchInputV2.tokens'
export type {
    SearchInputV2TokensType,
    ResponsiveSearchInputV2Tokens,
} from './components/InputsV2/SearchInputV2/SearchInputV2.tokens.types'
export { getOTPInputV2Tokens } from './components/InputsV2/OTPInputV2/OTPInputV2.tokens'
export type {
    OTPInputV2TokensType,
    ResponsiveOTPInputV2Tokens,
} from './components/InputsV2/OTPInputV2/OTPInputV2.tokens.types'
export type {
    InputLabelsV2Tokens,
    InputFooterV2Tokens,
    FloatingLabelsV2Tokens,
} from './components/InputsV2/inputV2.tokens'
export { getTextInputV2Tokens } from './components/InputsV2/TextInputV2/TextInputV2.tokens'
export type {
    TextInputV2TokensType,
    ResponsiveTextInputV2Tokens,
} from './components/InputsV2/TextInputV2/TextInputV2.tokens.types'
export { getUploadV2Tokens } from './components/InputsV2/UploadV2/UploadV2.tokens'
export type {
    UploadV2TokensType,
    ResponsiveUploadV2Tokens,
} from './components/InputsV2/UploadV2/UploadV2.tokens.types'
export {
    UploadState,
    UploadErrorReason,
} from './components/InputsV2/UploadV2/uploadV2.base.types'
export type {
    UploadFileBase,
    UploadBaseProps,
    UploadErrorReasonValue,
} from './components/InputsV2/UploadV2/uploadV2.base.types'

export { getBadgeTokens } from './components/Badge/badge.tokens'
export type {
    BadgeTokensType,
    ResponsiveBadgeTokens,
} from './components/Badge/badge.tokens.types'
export { BadgeColor, BadgeSize } from './components/Badge/Badge.types'
export type { BadgePosition } from './components/Badge/Badge.types'

export { getSkeletonTokens } from './components/Skeleton/skeleton.tokens'
export type {
    SkeletonTokensType,
    ResponsiveSkeletonTokens,
    SkeletonVariant,
    SkeletonShape,
} from './components/Skeleton/skeleton.tokens.types'
export { getTimelineTokens } from './components/Timeline/timeline.token'
export { getTopbarTokens } from './components/Topbar/topbar.tokens'
export { getSidebarTokens } from './components/Sidebar/sidebar.tokens'
export { getSidebarV3Tokens } from './components/SidebarV3/sidebarV3.tokens'
export type {
    SidebarV3TokensType,
    ResponsiveSidebarV3Tokens,
} from './components/SidebarV3/sidebarV3.tokens.types'
export { getMobileNavigationTokens } from './components/Sidebar/SidebarMobile/mobile.tokens'

// V2 factories the token engine resolves for TOPBARV2 / SIDEBARV2 /
// MOBILE_NAVIGATION_V2 and the V2 input slots (issue #1882). Without these
// the engine could only reach the light-only V1 factories above.
export { getTopbarV2Tokens } from './components/TopbarV2/topbarV2.tokens'
export type {
    TopbarV2TokenType,
    ResponsiveTopbarV2Tokens,
} from './components/TopbarV2/topbarV2.tokens.types'
export { getSidebarV2Tokens } from './components/SidebarV2/sidebarV2.tokens'
export type {
    SidebarV2TokensType,
    ResponsiveSidebarV2Tokens,
} from './components/SidebarV2/sidebarV2.tokens.types'
export { getMobileNavigationV2Tokens } from './components/SidebarV2/SidebarV2MobileNavigation/mobile.tokens'
export type {
    MobileNavigationV2TokenType,
    ResponsiveMobileNavigationV2Tokens,
} from './components/SidebarV2/SidebarV2MobileNavigation/mobile.tokens.types'
export { getChatInputV2Tokens } from './components/InputsV2/ChatInputV2/ChatInputV2.tokens'
export type {
    ChatInputV2TokensType,
    ResponsiveChatInputV2TokensType,
} from './components/InputsV2/ChatInputV2/ChatInputV2.tokens.types'
export { getChatInputV2MobileTokens } from './components/InputsV2/ChatInputV2/ChatInputV2Mobile.tokens'
export type { ChatInputV2MobileTokensType } from './components/InputsV2/ChatInputV2/ChatInputV2Mobile.tokens.types'
export { getMultiValueInputV2Tokens } from './components/InputsV2/MultiValueInputV2/MultiValueInputV2.tokens'
export type {
    MultiValueInputV2TokensType,
    ResponsiveMultiValueInputV2Tokens,
} from './components/InputsV2/MultiValueInputV2/MultiValueInputV2.tokens.types'
export { getSliderTokens } from './components/Slider/slider.tokens'
export type {
    SliderTokensType,
    ResponsiveSliderTokens,
} from './components/Slider/slider.tokens.types'
export { getSelectTokens } from './components/Select/select.tokens'
export type {
    SelectTokensType,
    ResponsiveSelectTokens,
} from './components/Select/select.tokens.types'
export { getTooltipV2Tokens } from './components/TooltipV2/tooltipV2.tokens'
export type { TooltipV2TokensType } from './components/TooltipV2/tooltipV2.tokens.types'
export {
    TooltipV2Side,
    TooltipV2Align,
    TooltipV2Size,
    TooltipV2SlotDirection,
} from './components/TooltipV2/tooltipV2.types'
export type { TooltipBaseProps } from './components/TooltipV2/tooltipV2.types'
export { getTimePickerTokens } from './components/TimePicker/timePicker.tokens'
export { getCalendarToken } from './components/DateRangePicker/dateRangePicker.tokens'

// StepperV2 — the step-status-circle step indicator, ported to native.
// Types and enums live in the React-free `stepperV2.base.types` module;
// web's `stepperV2.types.ts` extends these with `HTMLAttributes`.
export { getStepperV2Tokens } from './components/StepperV2/stepperV2.tokens'
export type {
    StepperV2TokensType,
    ResponsiveStepperV2Tokens,
} from './components/StepperV2/stepperV2.tokens'
export {
    StepperV2StepStatus,
    StepperV2Type,
} from './components/StepperV2/stepperV2.base.types'
export type {
    StepperV2Step,
    StepperV2SubStep,
    StepperV2InteractionState,
} from './components/StepperV2/stepperV2.base.types'

// Component enums and base prop types — needed by react-native consumers
// (`@juspay/blend-native`) that re-use the web token system via this entry.
// These are pure string constants / type-only exports, so they add zero
// runtime weight and no new dependencies.
export {
    ButtonV2Type,
    ButtonV2Size,
    ButtonV2SubType,
    ButtonV2State,
    PaddingDirection,
} from './components/ButtonV2/buttonV2.types'
export type { ButtonBaseProps } from './components/ButtonV2/buttonV2.types'

export {
    AlertV2Type,
    AlertV2SubType,
    AlertV2ActionPosition,
    AlertV2PaddingDirection,
} from './components/AlertV2/alertV2.types'
export type { AlertBaseProps } from './components/AlertV2/alertV2.types'

export {
    TagV2Type,
    TagV2Size,
    TagV2SubType,
    TagV2Color,
    TagV2PaddingDirection,
} from './components/TagV2/TagV2.types'
export type { TagBaseProps } from './components/TagV2/TagV2.types'

export { InputSizeV2, InputStateV2 } from './components/InputsV2/inputV2.types'
export type { TextInputBaseProps } from './components/InputsV2/TextInputV2/TextInputV2.types'

export {
    AvatarV2Size,
    AvatarV2Shape,
    AvatarV2Status,
    AvatarV2StatusPosition,
} from './components/AvatarV2/avatarV2.types'

export {
    ProgressBarV2Size,
    ProgressBarV2Variant,
    ProgressBarV2Appearance,
} from './components/ProgressBarV2/progressBarV2.tokens.types'

// KeyValuePairV2StateType is deliberately NOT exported: it is a numeric enum
// (vertical = 0, horizontal = 1); native models orientation as the
// 'vertical' | 'horizontal' string union its token keys already use.
export { KeyValuePairV2Size } from './components/KeyValuePairV2/keyValuePairV2.types'

export {
    CardV2Variant,
    CardV2Orientation,
    CardV2Padding,
} from './components/CardV2/cardV2.types'

// SnackbarV2Position is deliberately NOT exported: the native snackbar is a
// bottom-only stack (documented divergence).
export { SnackbarV2Variant } from './components/SnackbarV2/snackbarV2.types'

export {
    SelectorV2Size,
    SelectorV2InteractionState,
} from './components/SelectorV2/selectorV2.types'
export { CheckboxV2CheckedState } from './components/SelectorV2/CheckboxV2/checkboxV2.tokens.types'
export type { CheckboxBaseProps } from './components/SelectorV2/CheckboxV2/checkboxV2.types'
export type { RadioBaseProps } from './components/SelectorV2/RadioV2/radioV2.types'
export type { SwitchBaseProps } from './components/SelectorV2/SwitchV2/switchV2.types'

export { TabsV2Variant, TabsV2Size } from './components/TabsV2/tabsV2.types'
export type {
    TabsBaseProps,
    TabsV2State,
} from './components/TabsV2/tabsV2.types'

export {
    AccordionV2Type,
    AccordionV2ChevronPosition,
} from './components/AccordionV2/accordionV2.types'
export type {
    AccordionBaseProps,
    AccordionItemBaseProps,
} from './components/AccordionV2/accordionV2.types'

export { NumberInputV2Direction } from './components/InputsV2/NumberInputV2/numberInputV2.types'
export type { NumberInputBaseProps } from './components/InputsV2/NumberInputV2/numberInputV2.types'
export type { TextAreaBaseProps } from './components/InputsV2/TextAreaV2/TextAreaV2.types'
export type { SearchInputBaseProps } from './components/InputsV2/SearchInputV2/SearchInputV2.types'
export type { OTPInputBaseProps } from './components/InputsV2/OTPInputV2/OTPInputV2.types'

// SelectV2 shared enums and base types — shared by SingleSelectV2 and
// MultiSelectV2. Native re-uses the same enums (re-exported with cleaner
// names without the "V2" suffix from its own barrel).
export {
    SelectV2Alignment,
    SelectV2Variant,
    SelectV2Size,
    SelectV2Side,
} from './components/SelectV2/selectV2.shared.types'
export type {
    SelectV2BaseItemType,
    SelectV2FlattenedItemBase,
    SelectV2SkeletonProps,
} from './components/SelectV2/selectV2.shared.types'
export type {
    SelectV2ItemStates,
    SelectV2TriggerStates,
} from './components/SelectV2/selectV2.tokenStates'

// Pure selection math for multi-select — no React, no DOM. Shared between
// web and native so the cap/scope semantics cannot drift.
export {
    getNextSelectionAfterToggle,
    getNextSelectionForScope,
    isBlockedByMaxSelections,
    clampScopeToMaxSelections,
    emitLegacyScopeChanges,
} from './components/shared/multiSelectSelection'

// ---------------------------------------------------------------------------
// i18n
// ---------------------------------------------------------------------------
// Shared with `@juspay/blend-native`, which resolves strings and formats dates
// outside React. Imported from leaf modules rather than `./i18n`, whose barrel
// exports `useMessages` and `I18nContext` and would pull React into this
// React-free entry.
export type {
    BlendLocale,
    BlendTranslate,
    BlendFirstDayOfWeek,
    BlendI18nHandle,
    BlendI18nValue,
    MessageFragment,
    PluralCategory,
} from './i18n/types'
export {
    DEFAULT_LOCALE,
    DEFAULT_FIRST_DAY_OF_WEEK,
    MESSAGE_GROUPS,
} from './i18n/constants'
export type { MessageGroup } from './i18n/constants'
export { interpolate } from './i18n/interpolate'
export { resolveMessage, resetI18nWarnings } from './i18n/resolve'
export type { ResolveOptions } from './i18n/resolve'
export { createTranslator } from './i18n/createTranslator'
export { selectPluralCategory } from './i18n/plural'
export { resolveFirstDayOfWeek } from './i18n/firstDayOfWeek'
export {
    getDateTimeFormat,
    getNumberFormat,
    getPluralRules,
    getListFormat,
    resetFormatterCache,
} from './i18n/format/formatterCache'
export type {
    DateTimePresetName,
    NumberPresetName,
} from './i18n/format/formatterCache'
export {
    getMonthNames,
    getWeekdayNames,
    resetCalendarNameCache,
} from './i18n/format/calendarNames'
export { BLEND_MESSAGES } from './i18n/catalog'
export type { BlendMessageKey, BlendMessageOverrides } from './i18n/catalog'
