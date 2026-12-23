import { SingleSelect } from '../../../../packages/blend/lib/components/SingleSelect'
import { Switch } from '../../../../packages/blend/lib/components/Switch'
import { addSnackbar } from '../../../../packages/blend/lib/components/Snackbar'
import { SearchInputV2 } from '../../../../packages/blend/lib/components/InputsV2/SearchInputV2'
import { TextInputV2 } from '../../../../packages/blend/lib/components/InputsV2/TextInputV2'
import A11yReadout from './A11yReadout'
import {
    Search,
    X,
    Filter,
    Menu,
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Clock,
    Settings,
    Star,
} from 'lucide-react'
import { useState } from 'react'
import { Theme } from '../../../../packages/blend/lib/context/theme.enum'
import { useTheme } from '../../../../packages/blend/lib/context/ThemeContext'

const SearchInputV2Demo = () => {
    const { theme } = useTheme()
    const [playgroundValue, setPlaygroundValue] = useState('')
    const [showLeftSlot, setShowLeftSlot] = useState(true)
    const [showRightSlot, setShowRightSlot] = useState(false)
    const [isDisabled, setIsDisabled] = useState(false)
    const [hasError, setHasError] = useState(false)
    const playgroundPlaceholder = 'Search...'
    const [playgroundErrorMessage, setPlaygroundErrorMessage] = useState(
        'No orders match that ID'
    )
    const [playgroundHintText, setPlaygroundHintText] = useState(
        'Search by order ID or customer email'
    )
    const [showErrorMessage, setShowErrorMessage] = useState(true)
    const [showHintText, setShowHintText] = useState(true)

    // State for the accessibility checks section
    const [minLengthValue, setMinLengthValue] = useState('')
    const minLengthError =
        minLengthValue.length > 0 && minLengthValue.length < 3

    // State for interactive examples
    const [searchValue1, setSearchValue1] = useState('')
    const [searchValue2, setSearchValue2] = useState('')
    const [searchValue3, setSearchValue3] = useState('')

    const leftSlotOptions = [
        { value: 'search', label: 'Search', icon: <Search size={16} /> },
        { value: 'filter', label: 'Filter', icon: <Filter size={16} /> },
        { value: 'menu', label: 'Menu', icon: <Menu size={16} /> },
        { value: 'user', label: 'User', icon: <User size={16} /> },
        { value: 'mail', label: 'Mail', icon: <Mail size={16} /> },
        { value: 'phone', label: 'Phone', icon: <Phone size={16} /> },
        { value: 'location', label: 'Location', icon: <MapPin size={16} /> },
        { value: 'calendar', label: 'Calendar', icon: <Calendar size={16} /> },
    ]

    const rightSlotOptions = [
        { value: 'x', label: 'Clear (X)', icon: <X size={16} /> },
        { value: 'filter', label: 'Filter', icon: <Filter size={16} /> },
        { value: 'settings', label: 'Settings', icon: <Settings size={16} /> },
        { value: 'clock', label: 'Clock', icon: <Clock size={16} /> },
        { value: 'star', label: 'Star', icon: <Star size={16} /> },
    ]

    const [selectedLeftSlot, setSelectedLeftSlot] = useState('search')
    const [selectedRightSlot, setSelectedRightSlot] = useState('x')

    const getLeftSlotIcon = () => {
        const option = leftSlotOptions.find(
            (opt) => opt.value === selectedLeftSlot
        )
        return option?.icon
    }

    const getRightSlotIcon = () => {
        const option = rightSlotOptions.find(
            (opt) => opt.value === selectedRightSlot
        )
        return option?.icon
    }

    const handleClearSearch = (
        setValue: React.Dispatch<React.SetStateAction<string>>
    ) => {
        setValue('')
        addSnackbar({
            header: 'Search cleared',
        })
    }

    return (
        <div className="p-8 space-y-12">
            {/* Playground Section */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Playground</h2>
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <SingleSelect
                            label="Left Slot Icon"
                            items={[{ items: leftSlotOptions }]}
                            selected={selectedLeftSlot}
                            onSelect={(value) =>
                                setSelectedLeftSlot(value as string)
                            }
                            placeholder="Select left slot"
                        />

                        <SingleSelect
                            label="Right Slot Icon"
                            items={[{ items: rightSlotOptions }]}
                            selected={selectedRightSlot}
                            onSelect={(value) =>
                                setSelectedRightSlot(value as string)
                            }
                            placeholder="Select right slot"
                        />
                    </div>

                    <div className="flex items-center gap-6">
                        <Switch
                            label="Show Left Slot"
                            checked={showLeftSlot}
                            onChange={() => setShowLeftSlot(!showLeftSlot)}
                        />
                        <Switch
                            label="Show Right Slot"
                            checked={showRightSlot}
                            onChange={() => setShowRightSlot(!showRightSlot)}
                        />
                        <Switch
                            label="Disabled"
                            checked={isDisabled}
                            onChange={() => setIsDisabled(!isDisabled)}
                        />
                        <Switch
                            label="Error State"
                            checked={hasError}
                            onChange={() => setHasError(!hasError)}
                        />
                        <Switch
                            label="Show Error Message"
                            checked={showErrorMessage}
                            onChange={() =>
                                setShowErrorMessage(!showErrorMessage)
                            }
                        />
                        <Switch
                            label="Show Hint Text"
                            checked={showHintText}
                            onChange={() => setShowHintText(!showHintText)}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <TextInputV2
                            label="Error Message"
                            value={playgroundErrorMessage}
                            onChange={(e) =>
                                setPlaygroundErrorMessage(e.target.value)
                            }
                            placeholder="Shown while Error State is on"
                        />
                        <TextInputV2
                            label="Hint Text"
                            value={playgroundHintText}
                            onChange={(e) =>
                                setPlaygroundHintText(e.target.value)
                            }
                            placeholder="Shown unless an error message is"
                        />
                    </div>

                    <div
                        className={`min-h-40 rounded-2xl w-full flex justify-center items-center outline-1 p-8 ${
                            theme === Theme.DARK
                                ? 'outline-gray-700 bg-gray-900'
                                : 'outline-gray-200 bg-gray-50'
                        }`}
                    >
                        <div className="w-full max-w-md">
                            <A11yReadout target="input[role='searchbox']">
                                <SearchInputV2
                                    data-id={'Enter search query'}
                                    data-input-name="search"
                                    name="search"
                                    value={playgroundValue}
                                    onChange={(e) =>
                                        setPlaygroundValue(e.target.value)
                                    }
                                    placeholder={playgroundPlaceholder}
                                    leftSlot={
                                        showLeftSlot
                                            ? getLeftSlotIcon()
                                            : undefined
                                    }
                                    rightSlot={
                                        showRightSlot
                                            ? getRightSlotIcon()
                                            : undefined
                                    }
                                    disabled={isDisabled}
                                    error={hasError}
                                    errorMessage={
                                        showErrorMessage
                                            ? playgroundErrorMessage
                                            : undefined
                                    }
                                    hintText={
                                        showHintText
                                            ? playgroundHintText
                                            : undefined
                                    }
                                />
                            </A11yReadout>
                        </div>
                    </div>
                    <p className="text-sm text-gray-600 max-w-3xl">
                        Type in the field, then toggle Error State: the error
                        message replaces the hint, the field keeps focus and its
                        text, and the readout logs the alert. With Error State
                        on but no message, the hint stays.
                    </p>
                </div>
            </div>

            {/* Accessibility checks for issue #1889 */}
            <div className="space-y-6">
                <div className="space-y-2">
                    <h2 className="text-2xl font-bold">
                        Error, hint and naming checks
                    </h2>
                    <p className="text-sm text-gray-600 max-w-3xl">
                        Each case shows what a screen reader is given: the
                        field's name and where it comes from, and the
                        description linked through aria-describedby.
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            Live validation (type 1–2 characters)
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <SearchInputV2
                                value={minLengthValue}
                                onChange={(e) =>
                                    setMinLengthValue(e.target.value)
                                }
                                placeholder="Search orders"
                                leftSlot={<Search size={16} />}
                                error={minLengthError}
                                errorMessage="Enter at least 3 characters"
                                hintText="Search by order ID"
                            />
                        </A11yReadout>
                    </div>

                    <div className="space-y-3 md:col-span-2">
                        <h3 className="text-lg font-semibold">
                            In a toolbar row (message stays under the field)
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <div
                                data-testid="search-v2-toolbar"
                                className="flex flex-row items-start gap-4"
                            >
                                <SearchInputV2
                                    value="zz"
                                    onChange={() => {}}
                                    leftSlot={<Search size={16} />}
                                    error
                                    errorMessage="No matches"
                                />
                                <button
                                    type="button"
                                    className="border rounded-lg px-4 py-2 text-sm"
                                >
                                    Filter
                                </button>
                            </div>
                        </A11yReadout>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            Hint text only
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <SearchInputV2
                                value=""
                                onChange={() => {}}
                                placeholder="Search customers"
                                leftSlot={<User size={16} />}
                                hintText="Name, email or phone number"
                            />
                        </A11yReadout>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            Error with no message (hint is kept)
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <SearchInputV2
                                value="zz"
                                onChange={() => {}}
                                leftSlot={<Search size={16} />}
                                error
                                hintText="Search by order ID"
                            />
                        </A11yReadout>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            Consumer aria-describedby is merged
                        </h3>
                        <p
                            id="search-v2-demo-external-help"
                            className="text-sm text-gray-600"
                        >
                            Results update as you type.
                        </p>
                        <A11yReadout target="input[role='searchbox']">
                            <SearchInputV2
                                value="abc"
                                onChange={() => {}}
                                leftSlot={<Search size={16} />}
                                aria-describedby="search-v2-demo-external-help"
                                error
                                errorMessage="No matches"
                            />
                        </A11yReadout>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            No label: default name “Search”
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <SearchInputV2
                                value=""
                                onChange={() => {}}
                                placeholder="Find anything…"
                                leftSlot={<Search size={16} />}
                            />
                        </A11yReadout>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            Visible label via htmlFor (default not applied)
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <label
                                htmlFor="search-v2-demo-labelled"
                                className="block text-sm font-medium mb-2"
                            >
                                Find a customer
                            </label>
                            <SearchInputV2
                                id="search-v2-demo-labelled"
                                value=""
                                onChange={() => {}}
                                leftSlot={<User size={16} />}
                            />
                        </A11yReadout>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            Wrapping label (default not applied)
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <label className="block text-sm font-medium space-y-2">
                                <span>Find a product</span>
                                <SearchInputV2
                                    value=""
                                    onChange={() => {}}
                                    leftSlot={<Search size={16} />}
                                />
                            </label>
                        </A11yReadout>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">
                            aria-labelledby / aria-label from the consumer
                        </h3>
                        <A11yReadout target="input[role='searchbox']">
                            <p
                                id="search-v2-demo-heading"
                                className="text-sm font-medium mb-2"
                            >
                                Orders
                            </p>
                            <SearchInputV2
                                value=""
                                onChange={() => {}}
                                aria-labelledby="search-v2-demo-heading"
                                leftSlot={<Search size={16} />}
                            />
                        </A11yReadout>
                        <A11yReadout target="input[role='searchbox']">
                            <SearchInputV2
                                value=""
                                onChange={() => {}}
                                aria-label="Search invoices"
                                leftSlot={<Search size={16} />}
                            />
                        </A11yReadout>
                    </div>
                </div>
            </div>

            {/* Basic Examples */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Basic Examples</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Default Search
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search..."
                            leftSlot={<Search size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Search with Clear
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Type to search"
                            leftSlot={<Search size={16} />}
                            rightSlot={<X size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Filter Search</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Filter items..."
                            leftSlot={<Filter size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">User Search</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search users..."
                            leftSlot={<User size={16} />}
                        />
                    </div>
                </div>
            </div>

            {/* States */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">States</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Default</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Default state"
                            leftSlot={<Search size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Disabled</h3>
                        <SearchInputV2
                            value="Disabled search"
                            onChange={() => {}}
                            placeholder="Disabled state"
                            leftSlot={<Search size={16} />}
                            disabled
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Error</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Error state"
                            leftSlot={<Search size={16} />}
                            error
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">With Value</h3>
                        <SearchInputV2
                            value="Search query"
                            onChange={() => {}}
                            placeholder="Search..."
                            leftSlot={<Search size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Disabled with Value
                        </h3>
                        <SearchInputV2
                            value="Disabled search value"
                            onChange={() => {}}
                            placeholder="Search..."
                            leftSlot={<Search size={16} />}
                            disabled
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Error with Value
                        </h3>
                        <SearchInputV2
                            value="Invalid search"
                            onChange={() => {}}
                            placeholder="Search..."
                            leftSlot={<Search size={16} />}
                            error
                        />
                    </div>
                </div>
            </div>

            {/* Icon Variations */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Icon Variations</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Left Icon Only
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search..."
                            leftSlot={<Search size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Right Icon Only
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Type here..."
                            rightSlot={<Filter size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Both Icons</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search and filter"
                            leftSlot={<Search size={16} />}
                            rightSlot={<Filter size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">No Icons</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Plain search"
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Email Search</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search emails..."
                            leftSlot={<Mail size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Location Search
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search location..."
                            leftSlot={<MapPin size={16} />}
                        />
                    </div>
                </div>
            </div>

            {/* Interactive Examples */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Interactive Examples</h2>
                <div className="space-y-8">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Controlled Search with Clear
                        </h3>
                        <p className="text-sm text-gray-600">
                            Value: {searchValue1 || '(empty)'}
                        </p>
                        <SearchInputV2
                            value={searchValue1}
                            onChange={(e) => setSearchValue1(e.target.value)}
                            placeholder="Type to search..."
                            leftSlot={<Search size={16} />}
                            rightSlot={
                                searchValue1 ? (
                                    <button
                                        onClick={() =>
                                            handleClearSearch(setSearchValue1)
                                        }
                                        className="cursor-pointer"
                                    >
                                        <X size={16} />
                                    </button>
                                ) : undefined
                            }
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Search with Filter Action
                        </h3>
                        <p className="text-sm text-gray-600">
                            Value: {searchValue2 || '(empty)'}
                        </p>
                        <SearchInputV2
                            value={searchValue2}
                            onChange={(e) => setSearchValue2(e.target.value)}
                            placeholder="Search and filter..."
                            leftSlot={<Search size={16} />}
                            rightSlot={
                                <button
                                    onClick={() => {
                                        addSnackbar({
                                            header: `Filter clicked - Current search: ${searchValue2 || 'empty'}`,
                                        })
                                    }}
                                    className="cursor-pointer"
                                >
                                    <Filter size={16} />
                                </button>
                            }
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Date Search with Calendar
                        </h3>
                        <p className="text-sm text-gray-600">
                            Value: {searchValue3 || '(empty)'}
                        </p>
                        <SearchInputV2
                            value={searchValue3}
                            onChange={(e) => setSearchValue3(e.target.value)}
                            placeholder="Search dates..."
                            leftSlot={<Calendar size={16} />}
                            rightSlot={
                                searchValue3 ? (
                                    <button
                                        onClick={() =>
                                            handleClearSearch(setSearchValue3)
                                        }
                                        className="cursor-pointer"
                                    >
                                        <X size={16} />
                                    </button>
                                ) : undefined
                            }
                        />
                    </div>
                </div>
            </div>

            {/* Use Cases */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Common Use Cases</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Global Navigation Search
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search across the app..."
                            leftSlot={<Search size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Table Filter</h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Filter table data..."
                            leftSlot={<Filter size={16} />}
                            rightSlot={<Settings size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            User Directory
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Find a user..."
                            leftSlot={<User size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Phone Number Lookup
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search phone numbers..."
                            leftSlot={<Phone size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Address Finder
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Enter address..."
                            leftSlot={<MapPin size={16} />}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Time-based Search
                        </h3>
                        <SearchInputV2
                            value=""
                            onChange={() => {}}
                            placeholder="Search by time..."
                            leftSlot={<Clock size={16} />}
                        />
                    </div>
                </div>
            </div>

            {/* All States Comparison */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold">All States Comparison</h2>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <p className="text-sm font-medium mb-2">Default</p>
                            <SearchInputV2
                                value=""
                                onChange={() => {}}
                                placeholder="Default state"
                                leftSlot={<Search size={16} />}
                                rightSlot={<X size={16} />}
                            />
                        </div>

                        <div>
                            <p className="text-sm font-medium mb-2">
                                With Value
                            </p>
                            <SearchInputV2
                                value="Search query text"
                                onChange={() => {}}
                                placeholder="Default state"
                                leftSlot={<Search size={16} />}
                                rightSlot={<X size={16} />}
                            />
                        </div>

                        <div>
                            <p className="text-sm font-medium mb-2">Disabled</p>
                            <SearchInputV2
                                value="Disabled search"
                                onChange={() => {}}
                                placeholder="Disabled state"
                                leftSlot={<Search size={16} />}
                                rightSlot={<X size={16} />}
                                disabled
                            />
                        </div>

                        <div>
                            <p className="text-sm font-medium mb-2">Error</p>
                            <SearchInputV2
                                value="Invalid search query"
                                onChange={() => {}}
                                placeholder="Error state"
                                leftSlot={<Search size={16} />}
                                rightSlot={<X size={16} />}
                                error
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SearchInputV2Demo
