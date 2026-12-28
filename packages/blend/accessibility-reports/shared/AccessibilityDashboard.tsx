import { forwardRef, useState, useMemo } from 'react'
import { SingleSelect } from '../../lib/components/SingleSelect'
import {
    SelectMenuVariant,
    SelectMenuAlignment,
} from '../../lib/components/SingleSelect'
import ButtonAccessibility from '../Button/ButtonAccessibility'
import TextInputAccessibility from '../Inputs/TextInput/TextInputAccessibility'
import NumberInputAccessibility from '../Inputs/NumberInput/NumberInputAccessibility'
import UnitInputAccessibility from '../Inputs/UnitInput/UnitInputAccessibility'
import DropdownInputAccessibility from '../Inputs/DropdownInput/DropdownInputAccessibility'
import SearchInputAccessibility from '../Inputs/SearchInput/SearchInputAccessibility'
import OTPInputAccessibility from '../Inputs/OTPInput/OTPInputAccessibility'
import TextAreaAccessibility from '../Inputs/TextArea/TextAreaAccessibility'
import MultiValueInputAccessibility from '../Inputs/MultiValueInput/MultiValueInputAccessibility'
import CheckboxAccessibility from '../Checkbox/CheckboxAccessibility'
import RadioAccessibility from '../Radio/RadioAccessibility'
import SwitchAccessibility from '../Switch/SwitchAccessibility'
import SingleSelectAccessibility from '../SingleSelect/SingleSelectAccessibility'
import MultiSelectAccessibility from '../MultiSelect/MultiSelectAccessibility'
import StatCardAccessibility from '../StatCard/StatCardAccessibility'
import CardAccessibility from '../Card/CardAccessibility'
import ChartsAccessibility from '../Charts/ChartsAccessibility'
import SplitTagAccessibility from '../SplitTag/SplitTagAccessibility'
import AvatarAccessibility from '../Avatar/AvatarAccessibility'
import AvatarGroupAccessibility from '../AvatarGroup/AvatarGroupAccessibility'
import BreadcrumbAccessibility from '../Breadcrumb/BreadcrumbAccessibility'
import AlertAccessibility from '../Alert/AlertAccessibility'
import MenuAccessibility from '../Menu/MenuAccessibility'
import TagAccessibility from '../Tags/TagAccessibility'
import TooltipAccessibility from '../Tooltip/TooltipAccessibility'
import ModalAccessibility from '../Modal/ModalAccessibility'
import PopoverAccessibility from '../Popover/PopoverAccessibility'
import KeyValuePairAccessibility from '../KeyValuePair/KeyValuePairAccessibility'
import SnackbarAccessibility from '../Snackbar/SnackbarAccessibility'
import AccordionAccessibility from '../Accordion/AccordionAccessibility'
import TabsAccessibility from '../Tabs/TabsAccessibility'
import SidebarAccessibility from '../Sidebar/SidebarAccessibility'
import DrawerAccessibility from '../Drawer/DrawerAccessibility'
import StepperAccessibility from '../Stepper/StepperAccessibility'
import CodeBlockAccessibility from '../CodeBlock/CodeBlockAccessibility'
import ProgressBarAccessibility from '../ProgressBar/ProgressBarAccessibility'
import DataTableAccessibility from '../DataTable/DataTableAccessibility'
import UploadAccessibility from '../Upload/UploadAccessibility'
import ButtonGroupAccessibility from '../ButtonGroup/ButtonGroupAccessibility'
import DateRangePickerAccessibility from '../DateRangePicker/DateRangePickerAccessibility'
import SliderAccessibility from '../Slider/SliderAccessibility'
import ChatInputAccessibility from '../ChatInput/ChatInputAccessibility'

export type ComponentAccessibilitySection = {
    name: string
    displayName: string
    component: React.ComponentType<Record<string, never>>
}

// Component registry - import all accessibility components here
const componentRegistry: ComponentAccessibilitySection[] = [
    {
        name: 'Button',
        displayName: 'Button',
        component: ButtonAccessibility,
    },
    {
        name: 'TextInput',
        displayName: 'Text Input',
        component: TextInputAccessibility,
    },
    {
        name: 'NumberInput',
        displayName: 'Number Input',
        component: NumberInputAccessibility,
    },
    {
        name: 'UnitInput',
        displayName: 'Unit Input',
        component: UnitInputAccessibility,
    },
    {
        name: 'DropdownInput',
        displayName: 'Dropdown Input',
        component: DropdownInputAccessibility,
    },
    {
        name: 'SearchInput',
        displayName: 'Search Input',
        component: SearchInputAccessibility,
    },
    {
        name: 'OTPInput',
        displayName: 'OTP Input',
        component: OTPInputAccessibility,
    },
    {
        name: 'TextArea',
        displayName: 'Text Area',
        component: TextAreaAccessibility,
    },
    {
        name: 'MultiValueInput',
        displayName: 'Multi Value Input',
        component: MultiValueInputAccessibility,
    },
    {
        name: 'Checkbox',
        displayName: 'Checkbox',
        component: CheckboxAccessibility,
    },
    {
        name: 'Radio',
        displayName: 'Radio',
        component: RadioAccessibility,
    },
    {
        name: 'Switch',
        displayName: 'Switch',
        component: SwitchAccessibility,
    },
    {
        name: 'SingleSelect',
        displayName: 'SingleSelect',
        component: SingleSelectAccessibility,
    },
    {
        name: 'MultiSelect',
        displayName: 'MultiSelect',
        component: MultiSelectAccessibility,
    },
    {
        name: 'StatCard',
        displayName: 'StatCard',
        component: StatCardAccessibility,
    },
    {
        name: 'Card',
        displayName: 'Card',
        component: CardAccessibility,
    },
    {
        name: 'Charts',
        displayName: 'Charts',
        component: ChartsAccessibility,
    },
    {
        name: 'SplitTag',
        displayName: 'SplitTag',
        component: SplitTagAccessibility,
    },
    {
        name: 'Avatar',
        displayName: 'Avatar',
        component: AvatarAccessibility,
    },
    {
        name: 'AvatarGroup',
        displayName: 'AvatarGroup',
        component: AvatarGroupAccessibility,
    },
    {
        name: 'Breadcrumb',
        displayName: 'Breadcrumb',
        component: BreadcrumbAccessibility,
    },
    {
        name: 'Alert',
        displayName: 'Alert',
        component: AlertAccessibility,
    },
    {
        name: 'Menu',
        displayName: 'Menu',
        component: MenuAccessibility,
    },
    {
        name: 'Tag',
        displayName: 'Tag',
        component: TagAccessibility,
    },
    {
        name: 'Tooltip',
        displayName: 'Tooltip',
        component: TooltipAccessibility,
    },
    {
        name: 'Modal',
        displayName: 'Modal',
        component: ModalAccessibility,
    },
    {
        name: 'Popover',
        displayName: 'Popover',
        component: PopoverAccessibility,
    },
    {
        name: 'KeyValuePair',
        displayName: 'KeyValuePair',
        component: KeyValuePairAccessibility,
    },
    {
        name: 'Snackbar',
        displayName: 'Snackbar',
        component: SnackbarAccessibility,
    },
    {
        name: 'Accordion',
        displayName: 'Accordion',
        component: AccordionAccessibility,
    },
    {
        name: 'Tabs',
        displayName: 'Tabs',
        component: TabsAccessibility,
    },
    {
        name: 'Sidebar',
        displayName: 'Sidebar',
        component: SidebarAccessibility,
    },
    {
        name: 'Drawer',
        displayName: 'Drawer',
        component: DrawerAccessibility,
    },
    {
        name: 'Stepper',
        displayName: 'Stepper',
        component: StepperAccessibility,
    },
    {
        name: 'CodeBlock',
        displayName: 'Code Block',
        component: CodeBlockAccessibility,
    },
    {
        name: 'ProgressBar',
        displayName: 'ProgressBar',
        component: ProgressBarAccessibility,
    },
    {
        name: 'DataTable',
        displayName: 'DataTable',
        component: DataTableAccessibility,
    },
    {
        name: 'Upload',
        displayName: 'Upload',
        component: UploadAccessibility,
    },
    {
        name: 'ButtonGroup',
        displayName: 'ButtonGroup',
        component: ButtonGroupAccessibility,
    },
    {
        name: 'DateRangePicker',
        displayName: 'DateRangePicker',
        component: DateRangePickerAccessibility,
    },
    {
        name: 'Slider',
        displayName: 'Slider',
        component: SliderAccessibility,
    },
    {
        name: 'ChatInput',
        displayName: 'ChatInput',
        component: ChatInputAccessibility,
    },
    // Add more components here as they are added
]

export type AccessibilityDashboardProps = {
    className?: string
    defaultComponent?: string
}

const AccessibilityDashboard = forwardRef<
    HTMLDivElement,
    AccessibilityDashboardProps
>(({ className, defaultComponent = 'Button' }, ref) => {
    const [selectedComponent, setSelectedComponent] =
        useState<string>(defaultComponent)

    const selectedComponentInfo = useMemo(() => {
        return (
            componentRegistry.find((c) => c.name === selectedComponent) ||
            componentRegistry[0]
        )
    }, [selectedComponent])

    const componentOptions = useMemo(() => {
        return componentRegistry.map((component) => ({
            value: component.name,
            label: component.displayName,
        }))
    }, [])

    const ComponentSection = selectedComponentInfo?.component

    return (
        <div ref={ref} className={className}>
            <div className="space-y-6">
                {/* Component Selector */}
                {componentRegistry.length > 1 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold">
                                Component Accessibility
                            </h2>
                            <div className="w-64">
                                <SingleSelect
                                    placeholder="Select Component"
                                    variant={SelectMenuVariant.NO_CONTAINER}
                                    alignment={SelectMenuAlignment.END}
                                    selected={selectedComponent}
                                    onSelect={(value) =>
                                        setSelectedComponent(value)
                                    }
                                    items={[
                                        {
                                            items: componentOptions,
                                        },
                                    ]}
                                    enableSearch={true}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Render Selected Component Section */}
                {ComponentSection ? (
                    <ComponentSection />
                ) : (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                        <p className="text-yellow-800 font-semibold mb-2">
                            No accessibility section available
                        </p>
                        <p className="text-yellow-700 text-sm">
                            Please select a component with an accessibility
                            section.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
})

AccessibilityDashboard.displayName = 'AccessibilityDashboard'

export default AccessibilityDashboard
