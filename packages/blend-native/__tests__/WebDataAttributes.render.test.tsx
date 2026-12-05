import { Platform, Text as RNText } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import type { SingleSelectV2GroupType } from '@juspay/blend-design-system/node'
import { BlendNativeProvider } from '../src/theme/BlendNativeProvider'
import { webDataSet } from '../src/primitives/dataSet'
import { Button, ButtonGroup } from '../src/components/Button'
import { Tag } from '../src/components/Tag'
import { TextInput } from '../src/components/TextInput'
import { Checkbox } from '../src/components/Checkbox'
import { Switch } from '../src/components/Switch'
import { Radio } from '../src/components/Radio'
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '../src/components/Tabs'
import { SingleSelect } from '../src/components/SingleSelect'
import { MultiSelect } from '../src/components/MultiSelect'
import { Menu } from '../src/components/Menu'
import { Modal } from '../src/components/Modal'
import { Alert } from '../src/components/Alert'
import { Spinner } from '../src/components/Spinner'
import { KeyValuePair } from '../src/components/KeyValuePair'
import { StatCard } from '../src/components/StatCard'
import { Breadcrumb } from '../src/components/Breadcrumb'
import { Badge } from '../src/components/Badge'
import { SplitTag } from '../src/components/SplitTag'
import { Avatar } from '../src/components/Avatar'
import { Upload } from '../src/components/Upload'
import { Popover } from '../src/components/Popover'
import { Accordion, AccordionItem } from '../src/components/Accordion'
import { uploadLimitsId } from '../src/components/Upload/upload.utils'
import {
    menuItemWebData,
    selectItemWebData,
} from '../src/components/shared/dropdown/dropdownWebData'

// StatCard's Sparkline loads victory-native (ESM), which jest doesn't transform; no chart is drawn here.
jest.mock('../src/components/Sparkline', () => ({ Sparkline: () => null }))

/**
 * The `data-*` attributes components hand react-native-web through
 * `dataSet`, copied from their web Blend counterparts (ButtonV2, TagV2,
 * TextInputV2, CheckboxV2, SwitchV2, RadioV2, TabsV2, SingleSelectV2,
 * SelectItemV2, MenuV2Item, ModalV2, AlertV2, Spinner) so selectors written
 * against web Blend keep matching. Jest's preset reports `Platform.OS ===
 * 'ios'`; these cases switch it to `'web'`, which is all `webDataSet`
 * checks. What's asserted is the `dataSet` prop reaching host views —
 * turning it into DOM attributes is react-native-web's job.
 */

type DataSet = Record<string, string>

type JsonNode = {
    props: { dataSet?: DataSet }
    children: (JsonNode | string)[] | null
}

/** Every host node's `dataSet`, in render order. */
const dataSets = (): DataSet[] => {
    const found: DataSet[] = []
    const visit = (node: JsonNode | JsonNode[] | null) => {
        if (node === null) return
        if (Array.isArray(node)) {
            node.forEach(visit)
            return
        }
        if (node.props.dataSet) found.push(node.props.dataSet)
        node.children?.forEach((child) => {
            if (typeof child !== 'string') visit(child)
        })
    }
    visit(screen.toJSON() as JsonNode | JsonNode[] | null)
    return found
}

const wrap = (ui: React.ReactElement) =>
    render(<BlendNativeProvider>{ui}</BlendNativeProvider>)

describe('webDataSet', () => {
    afterEach(() => jest.restoreAllMocks())

    it('renders nothing off the web', () => {
        expect(webDataSet({ element: 'x' })).toEqual({})
    })

    it('drops undefined values and stringifies numbers on the web', () => {
        jest.replaceProperty(Platform, 'OS', 'web')
        expect(
            webDataSet({ element: 'menu-item', numeric: 2, state: undefined })
        ).toEqual({ dataSet: { element: 'menu-item', numeric: '2' } })
    })
})

describe('components — web data attributes', () => {
    const rn = jest.requireActual('react-native')
    let widthSpy: jest.SpyInstance

    beforeEach(() => {
        jest.replaceProperty(Platform, 'OS', 'web')
        // A desktop window: dialogs and dropdowns, not bottom sheets.
        widthSpy = jest.spyOn(rn, 'useWindowDimensions').mockReturnValue({
            width: 1024,
            height: 800,
            scale: 1,
            fontScale: 1,
        })
    })
    afterEach(() => {
        widthSpy.mockRestore()
        jest.restoreAllMocks()
    })

    it('marks a Button like ButtonV2', () => {
        wrap(<Button text="Save" onPress={jest.fn()} />)
        expect(dataSets()).toContainEqual({ button: 'Save', status: 'enabled' })
        expect(dataSets()).toContainEqual({ id: 'Save' })
    })

    it('merges a caller Button dataSet, keeping its own keys', () => {
        wrap(
            <Button
                text="Save"
                onPress={jest.fn()}
                dataSet={{ buttonFor: 'save', button: 'ignored' }}
            />
        )
        expect(dataSets()).toContainEqual({
            buttonFor: 'save',
            button: 'Save',
            status: 'enabled',
        })
    })

    it('reports a disabled and a loading Button status', () => {
        wrap(<Button text="Save" disabled />)
        expect(dataSets()).toContainEqual({
            button: 'Save',
            status: 'disabled',
        })
        screen.unmount()

        wrap(<Button text="Save" loading />)
        expect(dataSets()).toContainEqual({ button: 'Save', status: 'loading' })
        expect(dataSets()).toContainEqual({ status: 'loading' })
    })

    it('marks Button slots as leading / trailing icons', () => {
        wrap(
            <Button
                text="Next"
                leftSlot={{ slot: <RNText>L</RNText> }}
                rightSlot={{ slot: <RNText>R</RNText> }}
            />
        )
        expect(dataSets()).toContainEqual({ element: 'leading-icon' })
        expect(dataSets()).toContainEqual({ element: 'trailing-icon' })
    })

    it('marks a ButtonGroup like ButtonGroupV2', () => {
        wrap(
            <ButtonGroup stacked>
                <Button text="A" />
                <Button text="B" />
            </ButtonGroup>
        )
        expect(dataSets()).toContainEqual({
            buttonGroup: 'true',
            buttonGroupStacked: 'true',
            buttonGroupCount: '2',
        })
    })

    it('marks a Tag like TagV2', () => {
        wrap(<Tag text="Success" />)
        expect(dataSets()).toContainEqual({ tag: 'Success' })
        expect(dataSets()).toContainEqual({ id: 'Success' })
    })

    it('marks a TextInput, its label and its error like TextInputV2', () => {
        wrap(
            <TextInput
                label="Name"
                value=""
                required
                error={{ show: true, message: 'Required' }}
            />
        )
        expect(dataSets()).toContainEqual({
            textinput: 'Name',
            status: 'enabled',
        })
        expect(dataSets()).toContainEqual({
            element: 'input-label',
            id: 'Name',
        })
        expect(dataSets()).toContainEqual({ element: 'required-icon' })
        expect(dataSets()).toContainEqual({
            element: 'form-error',
            id: 'Required',
        })
    })

    it('marks a Checkbox like CheckboxV2', () => {
        wrap(<Checkbox checked label="Accept" subLabel="Terms apply" />)
        expect(dataSets()).toContainEqual({ checkbox: 'Accept' })
        expect(dataSets()).toContainEqual({
            element: 'checkbox',
            state: 'checked',
        })
        expect(dataSets()).toContainEqual({
            element: 'checkbox-label',
            id: 'Accept',
            status: 'enabled',
        })
        expect(dataSets()).toContainEqual({
            element: 'checkbox-description',
            id: 'Terms apply',
            status: 'enabled',
            descriptionText: 'Terms apply',
        })
    })

    it('marks a Switch and a Radio like SwitchV2 / RadioV2', () => {
        wrap(
            <>
                <Switch checked={false} label="Live mode" disabled />
                <Radio checked label="Monthly" />
            </>
        )
        expect(dataSets()).toContainEqual({
            switch: 'Live mode',
            status: 'disabled',
        })
        expect(dataSets()).toContainEqual({ state: 'unchecked' })
        expect(dataSets()).toContainEqual({
            element: 'switch-label',
            id: 'Live mode',
            status: 'disabled',
        })
        expect(dataSets()).toContainEqual({ radio: 'Monthly' })
        expect(dataSets()).toContainEqual({
            element: 'Radio-label',
            id: 'Monthly',
            status: 'enabled',
        })
    })

    it('marks Tabs like TabsV2, with the active state', () => {
        wrap(
            <Tabs defaultValue="one">
                <TabsList>
                    <TabsTrigger value="one">One</TabsTrigger>
                    <TabsTrigger value="two" disabled>
                        Two
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="one">
                    <RNText>panel</RNText>
                </TabsContent>
            </Tabs>
        )
        expect(dataSets()).toContainEqual({ tabs: 'tabs' })
        expect(dataSets()).toContainEqual({
            element: 'tabs-list',
            status: 'collapsed',
        })
        expect(dataSets()).toContainEqual({
            status: 'enabled',
            id: 'One',
            state: 'active',
        })
        expect(dataSets()).toContainEqual({
            status: 'disabled',
            id: 'Two',
            state: 'inactive',
        })
        expect(dataSets()).toContainEqual({
            element: 'content',
            id: 'one',
            state: 'active',
        })
    })

    const groups: SingleSelectV2GroupType[] = [
        {
            groupLabel: 'Fruits',
            items: [
                { value: 'apple', label: 'Apple' },
                { value: 'banana', label: 'Banana' },
            ],
        },
        { items: [{ value: 'carrot', label: 'Carrot' }] },
    ]

    it('marks a SingleSelect and its trigger like SingleSelectV2', () => {
        wrap(
            <SingleSelect
                label="Fruit"
                placeholder="Pick one"
                items={groups}
                selected=""
                onSelect={jest.fn()}
            />
        )
        expect(dataSets()).toContainEqual({
            singleSelectV2: 'Fruit',
            singleSelect: 'Fruit',
            status: 'enabled',
        })
        expect(dataSets()).toContainEqual({
            element: 'single-select-button',
            state: 'closed',
        })
        expect(dataSets()).toContainEqual({
            element: 'placeholder',
            id: 'Pick one',
        })
        expect(dataSets()).toContainEqual({ element: 'chevron-icon' })
    })

    it('marks open SingleSelect rows like SelectItemV2', () => {
        wrap(
            <SingleSelect
                placeholder="Pick one"
                items={groups}
                selected="banana"
                onSelect={jest.fn()}
                testID="ss"
            />
        )
        fireEvent.press(screen.getByTestId('ss-trigger'))
        // Radix's trigger state, which QA's single_select.is_closed reads
        expect(dataSets()).toContainEqual({
            element: 'single-select-button',
            state: 'open',
        })
        expect(dataSets()).toContainEqual({ dropdown: 'dropdown' })
        expect(dataSets()).toContainEqual({ element: 'menu-content' })
        expect(dataSets()).toContainEqual({ element: 'menu-group-label' })
        expect(dataSets()).toContainEqual({
            numeric: '2',
            state: 'selected',
            element: 'select-item',
            id: 'Banana',
        })
        // Numbering runs on across groups, as web's getMenuItemIndex.
        expect(dataSets()).toContainEqual({
            numeric: '3',
            state: 'not selected',
            element: 'select-item',
            id: 'Carrot',
        })
    })

    it('marks a Modal like ModalV2', () => {
        wrap(
            <Modal
                isOpen
                onClose={jest.fn()}
                title="Confirm"
                subtitle="Cannot be undone"
                primaryAction={{ text: 'Yes', onPress: jest.fn() }}
            >
                <RNText>body</RNText>
            </Modal>
        )
        expect(dataSets()).toContainEqual({ modal: 'Confirm' })
        expect(dataSets()).toContainEqual({ element: 'header', id: 'Confirm' })
        expect(dataSets()).toContainEqual({
            element: 'header-subtitle',
            id: 'Cannot be undone',
        })
        expect(dataSets()).toContainEqual({ element: 'body' })
        expect(dataSets()).toContainEqual({ element: 'footer' })
        expect(dataSets()).toContainEqual({ button: 'Yes', status: 'enabled' })
    })

    it('adds the caller Modal dataSet and titleDataSet without losing its own', () => {
        wrap(
            <Modal
                isOpen
                onClose={jest.fn()}
                title="Create Key"
                dataSet={{ modalComponent: 'Create Key', modal: 'ignored' }}
                titleDataSet={{ modalHeaderText: 'Create Key', element: 'x' }}
            >
                <RNText>body</RNText>
            </Modal>
        )
        expect(dataSets()).toContainEqual({
            modalComponent: 'Create Key',
            modal: 'Create Key',
        })
        expect(dataSets()).toContainEqual({
            modalHeaderText: 'Create Key',
            element: 'header',
            id: 'Create Key',
        })
    })

    it('marks a Menu trigger like MenuV2, keeping a Button trigger own attributes', () => {
        wrap(
            <Menu
                trigger={<Button text="Actions" />}
                items={[{ items: [{ label: { text: 'Edit' } }] }]}
            />
        )
        expect(dataSets()).toContainEqual({
            element: 'menu-trigger',
            button: 'Actions',
            status: 'enabled',
        })
    })

    it('marks MultiSelect action buttons like MultiSelectV2MenuActions', () => {
        wrap(
            <MultiSelect
                placeholder="Pick"
                items={groups}
                selectedValues={[]}
                onSelectionChange={jest.fn()}
                showActionButtons
                primaryAction={{ text: 'Apply', onClick: jest.fn() }}
                secondaryAction={{ text: 'Clear', onClick: jest.fn() }}
                testID="ms"
            />
        )
        fireEvent.press(screen.getByTestId('ms-trigger'))
        for (const text of ['Apply', 'Clear']) {
            expect(dataSets()).toContainEqual({
                buttonFor: text,
                dynamicButton: text,
                batchValue: text,
                button: text,
                status: 'enabled',
            })
        }
    })

    it('adds data-value to select rows only with a caller-controlled search', () => {
        const rows = () => dataSets().filter((d) => d.element === 'select-item')
        const { unmount } = wrap(
            <SingleSelect
                placeholder="Pick one"
                items={groups}
                selected=""
                onSelect={jest.fn()}
                testID="ss"
            />
        )
        fireEvent.press(screen.getByTestId('ss-trigger'))
        expect(rows().some((d) => 'value' in d)).toBe(false)
        unmount()

        wrap(
            <SingleSelect
                placeholder="Pick one"
                items={groups}
                selected=""
                onSelect={jest.fn()}
                search={{ show: true, searchText: '' }}
                testID="ss"
            />
        )
        fireEvent.press(screen.getByTestId('ss-trigger'))
        expect(rows().map((d) => d.value)).toEqual([
            'apple',
            'banana',
            'carrot',
        ])
    })

    it('marks an Alert and a Spinner like AlertV2 / Spinner', () => {
        wrap(
            <>
                <Alert heading="Heads up" description="Check this" />
                <Spinner size="md" />
            </>
        )
        expect(dataSets()).toContainEqual({ alert: 'Heads up' })
        expect(dataSets()).toContainEqual({ element: 'header', id: 'Heads up' })
        expect(dataSets()).toContainEqual({
            id: 'Check this',
            element: 'description',
        })
        expect(dataSets()).toContainEqual({
            spinner: 'true',
            spinnerSize: 'md',
            spinnerColor: 'default',
        })
    })

    it('marks a KeyValuePair like KeyValuePairV2', () => {
        wrap(<KeyValuePair keyString="Order ID" value="ORD-1" />)
        expect(dataSets()).toContainEqual({ keyvaluepair: 'Order ID' })
        expect(dataSets()).toContainEqual({ element: 'key', id: 'Order ID' })
        expect(dataSets()).toContainEqual({ element: 'value', id: 'ORD-1' })
        screen.unmount()

        wrap(
            <KeyValuePair
                keyString="Customer"
                slots={{
                    key: <RNText>k</RNText>,
                    valueLeft: <RNText>l</RNText>,
                    valueRight: <RNText>r</RNText>,
                }}
            />
        )
        // no value text: web's "value" id
        expect(dataSets()).toContainEqual({ element: 'value', id: 'value' })
        expect(dataSets()).toContainEqual({ element: 'key-slot' })
        expect(dataSets()).toContainEqual({ element: 'value-left-slot' })
        expect(dataSets()).toContainEqual({ element: 'value-right-slot' })
    })

    it('marks a StatCard like StatCardV2, with the caller root attributes', () => {
        wrap(
            <StatCard
                title="Success Rate"
                value="98.2%"
                subtitle="vs last week"
                change={{ value: '1.5', rightSymbol: '%' }}
                dataSet={{ statcard: 'Success Rate' }}
            />
        )
        expect(dataSets()).toContainEqual({ statcard: 'Success Rate' })
        expect(dataSets()).toContainEqual({
            element: 'statcard-header',
            id: 'Success Rate',
        })
        expect(dataSets()).toContainEqual({ element: 'statcard-data' })
        expect(dataSets()).toContainEqual({ element: 'statcard-delta' })
        expect(dataSets()).toContainEqual({ element: 'change-arrow' })
        expect(dataSets()).toContainEqual({ status: 'increase' })
        expect(dataSets()).toContainEqual({
            element: 'statcard-subtitle',
            id: 'vs last week',
        })
    })

    it('marks a Breadcrumb like BreadcrumbV2', () => {
        wrap(
            <Breadcrumb
                items={[
                    { label: 'Home', onPress: jest.fn() },
                    {
                        label: 'Orders',
                        leftSlot: <RNText>i</RNText>,
                    },
                ]}
            />
        )
        expect(dataSets()).toContainEqual({
            breadcrumb: 'breadcrumb',
            status: 'enabled-notselected',
        })
        expect(
            dataSets().filter((d) => d.element === 'breadcrumb-item')
        ).toHaveLength(2)
        expect(dataSets()).toContainEqual({ element: 'breadcrumb-icon' })
    })

    it('marks a Badge pill, dot and wrapper like Badge', () => {
        wrap(
            <>
                <Badge count={5} />
                <Badge isCircular>
                    <RNText>bell</RNText>
                </Badge>
            </>
        )
        expect(dataSets()).toContainEqual({ badge: 'pill', content: '5' })
        expect(dataSets()).toContainEqual({ id: '5' })
        expect(dataSets()).toContainEqual({ badge: 'dot' })
        expect(dataSets()).toContainEqual({
            badgeWrapper: 'true',
            circular: 'true',
        })
    })

    it('marks a SplitTag and its sides like SplitTag', () => {
        wrap(
            <SplitTag
                primaryTag={{ text: 'Status' }}
                secondaryTag={{ text: 'Live' }}
            />
        )
        expect(dataSets()).toContainEqual({ splitTag: 'Status' })
        // the side's own attributes win over Tag's data-tag, as web's spread order
        expect(dataSets()).toContainEqual({
            tag: 'Status',
            element: 'primary-tag',
            status: '',
            id: 'Status',
        })
        expect(dataSets()).toContainEqual({
            tag: 'Live',
            element: 'secondary-tag',
            status: '',
            id: 'Live',
        })
    })

    it('marks an Avatar, its fallback and slots like AvatarV2', () => {
        wrap(
            <Avatar
                alt="Jane Doe"
                leftSlot={<RNText>l</RNText>}
                rightSlot={<RNText>r</RNText>}
            />
        )
        expect(dataSets()).toContainEqual({
            avatar: 'Jane Doe',
            variant: 'text',
            shape: 'circular',
            status: 'offline',
        })
        expect(dataSets()).toContainEqual({ avatarFallback: 'true' })
        expect(dataSets()).toContainEqual({
            avatarWrapper: 'true',
            status: 'offline',
        })
        expect(dataSets()).toContainEqual({ element: 'leading-slot' })
        expect(dataSets()).toContainEqual({ element: 'trailing-slot' })
    })

    it('marks the Upload box like UploadV2', () => {
        wrap(
            <Upload
                label="Documents"
                multiple={false}
                maxSize={2 * 1024 * 1024}
            />
        )
        expect(dataSets()).toContainEqual({
            upload: 'Documents',
            status: 'enabled',
            id: 'maxFiles-1 & maxSize-2Mb',
        })
        expect(uploadLimitsId(undefined, 0)).toBe('maxFiles-undefined ')
    })

    it('marks an open Popover like PopoverV2', () => {
        wrap(
            <Popover
                open
                trigger={<RNText>anchor</RNText>}
                heading="Filters"
                description="Narrow the list"
                primaryAction={{ text: 'Apply' }}
            >
                <RNText>body</RNText>
            </Popover>
        )
        expect(dataSets()).toContainEqual({ popover: 'Filters' })
        expect(dataSets()).toContainEqual({ element: 'popover-header' })
        expect(dataSets()).toContainEqual({
            element: 'popover-header',
            id: 'Filters',
        })
        expect(dataSets()).toContainEqual({
            element: 'popover-description',
            id: 'Narrow the list',
        })
        expect(dataSets()).toContainEqual({ element: 'popover-footer' })
    })

    it('marks an Accordion item, trigger and header like AccordionV2', () => {
        wrap(
            <Accordion>
                <AccordionItem value="a" title="First" testID="ia">
                    <RNText>content a</RNText>
                </AccordionItem>
            </Accordion>
        )
        expect(dataSets()).toContainEqual({ accordion: 'accordion-v2' })
        expect(dataSets()).toContainEqual({
            element: 'accordion-item',
            id: 'First',
            status: 'enabled',
            state: 'closed',
            orientation: 'vertical',
        })
        expect(dataSets()).toContainEqual({
            element: 'accordion-item-header',
            id: 'First',
        })
        expect(dataSets()).toContainEqual({ element: 'chevron-icon' })
        fireEvent.press(screen.getByTestId('ia-trigger'))
        expect(dataSets()).toContainEqual(
            expect.objectContaining({
                element: 'accordion-item',
                state: 'open',
            })
        )
        expect(dataSets()).toContainEqual(
            expect.objectContaining({
                state: 'open',
                orientation: 'vertical',
                type: expect.any(String),
            })
        )
    })
})

describe('dropdown row attributes', () => {
    it('builds SelectItemV2 attributes for a single-select row', () => {
        expect(
            selectItemWebData(
                { value: 'in', label: 'India', subLabel: 'IN' },
                0,
                true,
                'single'
            )
        ).toEqual({
            item: {
                numeric: 1,
                state: 'selected',
                element: 'select-item',
                id: 'India',
            },
            leadingSlot: { element: 'icon' },
            label: { element: 'select-item-label', id: 'India' },
            text: { text: 'India', truncate: 'true' },
            checkmark: {
                element: 'checkbox',
                id: 'in',
                state: 'selected',
                status: 'enabled',
            },
            subLabel: { element: 'select-item-sublabel', id: 'IN' },
            subText: { truncate: 'true' },
        })
    })

    it('uses the multi element and no checkmark for a multi-select row', () => {
        const data = selectItemWebData(
            { value: 'a', label: '' },
            4,
            false,
            'multi'
        )
        expect(data.item).toEqual({
            numeric: 5,
            state: 'not selected',
            element: 'select-item-v2-multi',
            id: 'select-item-v2-multi',
        })
        expect(data.checkmark).toBeUndefined()
    })

    it('builds MenuV2Item attributes, ids falling back to the group index', () => {
        const data = menuItemWebData(
            { label: { text: 'Edit' }, selected: true },
            1
        )
        expect(data.item).toEqual({
            element: 'menu-item',
            id: 'menu-item-1',
            status: 'enabled',
            numeric: 2,
            state: 'selected',
        })
        expect(data.label).toEqual({
            element: 'select-item-label',
            id: 'menu-item-1-select-label',
        })
        expect(data.checkmark).toEqual({ element: 'menu-item-checkmark' })
        expect(data.checkmarkPosition).toBe(true)
    })

    it('builds MenuV2SubMenu attributes for an item with a sub-menu', () => {
        expect(
            menuItemWebData(
                {
                    id: 'more',
                    label: { text: 'More' },
                    disabled: true,
                    subMenu: [{ label: { text: 'x' } }],
                },
                0
            )
        ).toEqual({
            item: {
                element: 'menu-item',
                id: 'more',
                status: 'disabled',
                numeric: 1,
            },
            leadingSlot: { element: 'left-slot' },
            chevron: { element: 'chevron-icon' },
        })
    })
})
