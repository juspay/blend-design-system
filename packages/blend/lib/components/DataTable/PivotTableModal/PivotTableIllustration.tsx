/**
 * Pivot Table Illustration Component
 * Displays when no pivot configuration is set
 * Uses a 2x-sized WebP illustration (510x294 for 255x150 display)
 */

// Import the pivot table illustration image
import pivotTableIllustration from './pivot-table-illustration.webp'
import { DATA_TABLE_MESSAGES } from '../../../i18n/catalog/dataTable.messages'
import { useMessages } from '../../../i18n/useMessages'

export const PivotTableIllustration = () => {
    const { m } = useMessages(DATA_TABLE_MESSAGES)
    return (
        <img
            src={pivotTableIllustration}
            alt={m('data-table.a11y.pivot-illustration')}
            width={255}
            height={150}
            style={{
                objectFit: 'contain',
                objectPosition: 'center',
                userSelect: 'none',
                pointerEvents: 'none',
                display: 'block',
            }}
        />
    )
}

export default PivotTableIllustration
