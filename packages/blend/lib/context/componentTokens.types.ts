/**
 * The component token slot map: one entry per `useResponsiveTokens` slot.
 *
 * Types only, and a leaf: `initComponentTokens` (the single place slot
 * defaults are resolved) imports these, and `ThemeContext` imports
 * `initComponentTokens`, so keeping them in `ThemeContext` would be a cycle.
 */
import type { ResponsiveSearchInputTokens } from '../components/Inputs/SearchInput/searchInput.tokens'
import type { ResponsiveTagTokens } from '../components/Tags/tag.tokens'
import type { ResponsiveTextAreaTokens } from '../components/Inputs/TextArea/textarea.token'
import type { ResponsiveRadioTokens } from '../components/Radio/radio.token'
import type { ResponsiveSwitchTokens } from '../components/Switch/switch.token'
import type { ResponsiveTextInputTokens } from '../components/Inputs/TextInput/textInput.tokens'
import type { ResponsiveNumberInputTokens } from '../components/Inputs/NumberInput/numberInput.tokens'
import type { ResponsiveAlertTokens } from '../components/Alert/alert.tokens'
import type { ResponsiveOTPInputTokens } from '../components/Inputs/OTPInput/otpInput.tokens'
import type { ResponsiveTooltipTokens } from '../components/Tooltip/tooltip.tokens'
import type { ResponsiveUnitInputTokens } from '../components/Inputs/UnitInput/unitInput.tokens'
import type { ResponsiveMultiValueInputTokens } from '../components/Inputs/MultiValueInput/multiValueInput.tokens'
import type { ResponsiveDropdownInputTokens } from '../components/Inputs/DropdownInput/dropdownInput.tokens'
import type { ResponsiveCheckboxTokens } from '../components/Checkbox/checkbox.token'
import type { ResponsiveTabsTokens } from '../components/Tabs/tabs.token'
import type { ResponsiveButtonTokens } from '../components/Button/button.tokens'
import type { ResponsiveButtonV2Tokens } from '../components/ButtonV2/buttonV2.tokens'
import type { ResponsiveModalTokens } from '../components/Modal/modal.tokens'
import type { ResponsiveBreadcrumbTokens } from '../components/Breadcrumb/breadcrumb.tokens'
import type { ResponsivePopoverTokens } from '../components/Popover/popover.tokens'
import type { ResponsiveMenuTokensType } from '../components/Menu/menu.tokens'
import type { ResponsiveMenuV2TokensType } from '../components/MenuV2/menuV2.tokens'
import type { ResponsiveMultiSelectTokens } from '../components/MultiSelect/multiSelect.tokens'
import type { ResponsiveSingleSelectTokens } from '../components/SingleSelect/singleSelect.tokens'
import type { ResponsiveTableTokens } from '../components/DataTable/dataTable.tokens'
import type { ResponsiveCalendarTokens } from '../components/DateRangePicker/dateRangePicker.tokens.types'
import type { ResponsiveAccordionTokens } from '../components/Accordion/accordion.tokens'
import type { ResponsiveStatCardTokens } from '../components/StatCard/statcard.tokens'
import type { ResponsiveProgressBarTokens } from '../components/ProgressBar/progressbar.tokens'
import type { ResponsiveDrawerTokens } from '../components/Drawer/drawer.tokens'
import type { ResponsiveChartTokens } from '../components/Charts/chart.tokens'
import type { ResponsiveSnackbarTokens } from '../components/Snackbar/snackbar.tokens'
import type { ResponsiveKeyValuePairTokens } from '../components/KeyValuePair/KeyValuePair.tokens'
import type { ResponsiveCardTokens } from '../components/Card/card.tokens'
import type { ResponsiveCardV2Tokens } from '../components/CardV2/cardV2.tokens'
import type { ResponsiveTopbarTokens } from '../components/Topbar/topbar.tokens'
import type { ResponsiveTopbarV2Tokens } from '../components/TopbarV2/topbarV2.tokens'
import type { ResponsiveAvatarTokens } from '../components/Avatar/avatar.tokens'
import type { ResponsiveAvatarGroupTokens } from '../components/AvatarGroup/avatarGroup.tokens'
import type { ResponsiveSidebarTokens } from '../components/Sidebar/sidebar.tokens'
import type { ResponsiveSidebarV3Tokens } from '../components/SidebarV3/sidebarV3.tokens.types'
import type { ResponsiveDirectoryTokens } from '../components/Directory/directory.tokens'
import type { ResponsiveUploadTokens } from '../components/Upload/upload.tokens'
import type { ResponsiveCodeBlockTokens } from '../components/CodeBlock/codeBlock.token'
import type { ResponsiveSkeletonTokens } from '../components/Skeleton/skeleton.tokens'
import type { ResponsiveSpinnerTokens } from '../components/Spinner/spinner.tokens'
import type { ResponsiveEmptyStateTokens } from '../components/EmptyState/emptyState.tokens'
import type { ResponsiveMobileNavigationTokens } from '../components/Sidebar/SidebarMobile/mobile.tokens'
import type { ResponsiveMobileNavigationV2Tokens } from '../components/SidebarV2/SidebarV2MobileNavigation/mobile.tokens'
import type { ResponsiveStepperTokens } from '../components/Stepper/stepper.tokens'
import type { ResponsiveButtonGroupTokens } from '../components/ButtonGroup/buttonGroup.tokens'
import type { ResponsiveChatInputTokensType } from '../components/ChatInput/chatInput.tokens'
import type { ResponsiveTagV2Tokens } from '../components/TagV2/tagV2.tokens'
import type { ResponsiveAlertV2Tokens } from '../components/AlertV2/alertV2.tokens'
import type { ResponsiveAccordionV2Tokens } from '../components/AccordionV2/accordionV2.tokens'
import type { ResponsiveSnackbarV2Tokens } from '../components/SnackbarV2/snackbarV2.tokens'
import type { ResponsiveSwitchV2Tokens } from '../components/SelectorV2/SwitchV2/switchV2.tokens'
import type { ResponsiveSingleSelectV2Tokens } from '../components/SingleSelectV2/singleSelectV2.tokens'
import type { ResponsiveMultiSelectV2Tokens } from '../components/MultiSelectV2/multiSelectV2.tokens'
import type { ResponsiveAvatarV2Tokens } from '../components/AvatarV2/avatarV2.tokens'
import type { ResponsiveTextInputV2Tokens } from '../components/InputsV2/TextInputV2/TextInputV2.tokens'
import type { ResponsiveTextAreaV2Tokens } from '../components/InputsV2/TextAreaV2/TextAreaV2.tokens'
import type { ResponsiveChartV2Tokens } from '../components/ChartsV2/chartV2.tokens'
import type { ResponsiveTimelineTokens } from '../components/Timeline/timeline.token'
import type { ResponsiveCheckboxV2Tokens } from '../components/SelectorV2/CheckboxV2/checkboxV2.tokens'
import type { ResponsiveKeyValuePairV2Tokens } from '../components/KeyValuePairV2/keyValuePairV2.tokens'
import type { ResponsiveStatCardV2Tokens } from '../components/StatCardV2/statcardV2.tokens'
import type { ResponsiveTooltipV2Tokens } from '../components/TooltipV2/tooltipV2.tokens'
import type { ResponsiveRadioV2Tokens } from '../components/SelectorV2/RadioV2/radioV2.tokens'
import type { ResponsivePopoverV2Tokens } from '../components/PopoverV2/popoverV2.token'
import type { ResponsiveSidebarV2Tokens } from '../components/SidebarV2/sidebarV2.tokens'
import type { ResponsiveTabsV2Tokens } from '../components/TabsV2/tabsV2.tokens'
import type { ResponsiveCodeEditorV2Tokens } from '../components/CodeEditorV2/codeEditorV2.tokens'
import type { ResponsiveProgressBarV2Tokens } from '../components/ProgressBarV2/progressBarV2.tokens'
import type { ResponsiveStepperV2Tokens } from '../components/StepperV2/stepperV2.tokens'
import type { ResponsiveBreadcrumbV2Tokens } from '../components/BreadcrumbV2/breadcrumbV2.tokens'
import type { ResponsiveMultiValueInputV2Tokens } from '../components/InputsV2/MultiValueInputV2/MultiValueInputV2.tokens'
import type { ResponsiveNumberInputV2Tokens } from '../components/InputsV2/NumberInputV2/numberInputV2.tokens'
import type { ResponsiveOTPInputV2Tokens } from '../components/InputsV2/OTPInputV2/OTPInputV2.tokens'
import type { ResponsiveBadgeTokens } from '../components/Badge/badge.tokens'
import type { ResponsiveSearchInputV2Tokens } from '../components/InputsV2/SearchInputV2/SearchInputV2.tokens'
import type { ResponsiveChatInputV2TokensType } from '../components/InputsV2/ChatInputV2/ChatInputV2.tokens'
import type { ChatInputV2MobileTokensType } from '../components/InputsV2/ChatInputV2/ChatInputV2Mobile.tokens'
import type { ResponsiveUploadV2Tokens } from '../components/InputsV2/UploadV2/UploadV2.tokens'
import type { ResponsiveModalV2Tokens } from '../components/ModalV2/modalV2.tokens.types'
import type { ResponsiveDrawerV2Tokens } from '../components/DrawerV2/drawerV2.tokens.types'
import type { ResponsiveTimePickerTokens } from '../components/TimePicker/timePicker.tokens.types'
import type { ResponsiveSliderTokens } from '../components/Slider/slider.tokens'
import type { ResponsiveSelectTokens } from '../components/Select/select.tokens'

export type ComponentTokenType = {
    TAGS?: ResponsiveTagTokens
    SEARCH_INPUT?: ResponsiveSearchInputTokens
    TEXT_AREA?: ResponsiveTextAreaTokens
    TEXT_AREA_V2?: ResponsiveTextAreaV2Tokens
    RADIO?: ResponsiveRadioTokens
    SWITCH?: ResponsiveSwitchTokens
    TEXT_INPUT?: ResponsiveTextInputTokens
    NUMBER_INPUT?: ResponsiveNumberInputTokens
    ALERT?: ResponsiveAlertTokens
    OTP_INPUT?: ResponsiveOTPInputTokens
    TOOLTIP?: ResponsiveTooltipTokens
    UNIT_INPUT?: ResponsiveUnitInputTokens
    MULTI_VALUE_INPUT?: ResponsiveMultiValueInputTokens
    DROPDOWN_INPUT?: ResponsiveDropdownInputTokens
    CHECKBOX?: ResponsiveCheckboxTokens
    TABS?: ResponsiveTabsTokens
    BUTTON?: ResponsiveButtonTokens
    MODAL?: ResponsiveModalTokens
    BREADCRUMB?: ResponsiveBreadcrumbTokens
    POPOVER?: ResponsivePopoverTokens
    MENU?: ResponsiveMenuTokensType
    MENU_V2?: ResponsiveMenuV2TokensType
    MULTI_SELECT?: ResponsiveMultiSelectTokens
    SINGLE_SELECT?: ResponsiveSingleSelectTokens
    TABLE?: ResponsiveTableTokens
    CALENDAR?: ResponsiveCalendarTokens
    TIME_PICKER?: ResponsiveTimePickerTokens
    ACCORDION?: ResponsiveAccordionTokens
    STAT_CARD?: ResponsiveStatCardTokens
    PROGRESS_BAR?: ResponsiveProgressBarTokens
    DRAWER?: ResponsiveDrawerTokens
    CHARTS?: ResponsiveChartTokens
    SNACKBAR?: ResponsiveSnackbarTokens
    STEPPER?: ResponsiveStepperTokens
    KEYVALUEPAIR?: ResponsiveKeyValuePairTokens
    CARD?: ResponsiveCardTokens
    CARDV2?: ResponsiveCardV2Tokens
    SKELETON?: ResponsiveSkeletonTokens
    SPINNER?: ResponsiveSpinnerTokens
    EMPTY_STATE?: ResponsiveEmptyStateTokens
    TOPBAR?: ResponsiveTopbarTokens
    TOPBARV2?: ResponsiveTopbarV2Tokens
    AVATAR?: ResponsiveAvatarTokens
    AVATAR_GROUP?: ResponsiveAvatarGroupTokens
    SIDEBAR?: ResponsiveSidebarTokens
    DIRECTORY?: ResponsiveDirectoryTokens
    MOBILE_NAVIGATION?: ResponsiveMobileNavigationTokens
    MOBILE_NAVIGATION_V2?: ResponsiveMobileNavigationV2Tokens
    UPLOAD?: ResponsiveUploadTokens
    CODE_BLOCK?: ResponsiveCodeBlockTokens
    BUTTON_GROUP?: ResponsiveButtonGroupTokens
    CHAT_INPUT?: ResponsiveChatInputTokensType
    CHAT_INPUTV2?: ResponsiveChatInputV2TokensType
    TIMELINE?: ResponsiveTimelineTokens
    BUTTONV2?: ResponsiveButtonV2Tokens
    TAGV2?: ResponsiveTagV2Tokens
    ALERTV2?: ResponsiveAlertV2Tokens
    ACCORDIONV2?: ResponsiveAccordionV2Tokens
    SNACKBARV2?: ResponsiveSnackbarV2Tokens
    SWITCHV2?: ResponsiveSwitchV2Tokens
    SINGLE_SELECT_V2?: ResponsiveSingleSelectV2Tokens
    MULTI_SELECT_V2?: ResponsiveMultiSelectV2Tokens
    AVATARV2?: ResponsiveAvatarV2Tokens
    TEXT_INPUTV2?: ResponsiveTextInputV2Tokens
    CHARTSV2?: ResponsiveChartV2Tokens
    CHECKBOXV2?: ResponsiveCheckboxV2Tokens
    KEYVALUEPAIRV2?: ResponsiveKeyValuePairV2Tokens
    STATCARDV2?: ResponsiveStatCardV2Tokens
    TOOLTIPV2?: ResponsiveTooltipV2Tokens
    RADIOV2?: ResponsiveRadioV2Tokens
    POPOVERV2?: ResponsivePopoverV2Tokens
    SIDEBARV2?: ResponsiveSidebarV2Tokens
    SIDEBARV3?: ResponsiveSidebarV3Tokens
    TABSV2?: ResponsiveTabsV2Tokens
    BREADCRUMBV2?: ResponsiveBreadcrumbV2Tokens
    CODEEDITORV2?: ResponsiveCodeEditorV2Tokens
    PROGRESS_BARV2?: ResponsiveProgressBarV2Tokens
    MULTI_VALUE_INPUT_V2?: ResponsiveMultiValueInputV2Tokens
    NUMBER_INPUT_V2?: ResponsiveNumberInputV2Tokens
    OTP_INPUTV2?: ResponsiveOTPInputV2Tokens
    BADGE?: ResponsiveBadgeTokens
    SEARCH_INPUT_V2?: ResponsiveSearchInputV2Tokens
    CHAT_INPUTV2_MOBILE?: ChatInputV2MobileTokensType
    STEPPERV2?: ResponsiveStepperV2Tokens
    UPLOADV2?: ResponsiveUploadV2Tokens
    MODALV2?: ResponsiveModalV2Tokens
    DRAWERV2?: ResponsiveDrawerV2Tokens
    SLIDER?: ResponsiveSliderTokens
    SELECT?: ResponsiveSelectTokens
}

export type DeepPartial<T> = T extends readonly unknown[]
    ? T
    : T extends object
      ? { [key in keyof T]?: DeepPartial<T[key]> }
      : T

export type ComponentTokenOverrides = DeepPartial<ComponentTokenType>
