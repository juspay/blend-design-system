import { HelpCircle } from 'lucide-react-native'
import { TooltipV2Size } from '@juspay/blend-design-system/node'
import { Block } from '../../../primitives/Block'
import { Tooltip } from '../../Tooltip'
import { webDataSet, type WebDataSet } from '../../../primitives/dataSet'

/**
 * The help icon after a field's label, its text in a small `Tooltip` —
 * web's `InputLabelsV2` / select label `helpIconText` (`HelpCircleIcon` in
 * a 16px box).
 */
export function HelpIcon({
    text,
    size,
    color,
    testID,
    dataSet,
}: {
    text: string
    size: number
    color: string
    testID?: string
    /** `data-*` attributes for the icon box on react-native-web. */
    dataSet?: WebDataSet
}) {
    return (
        <Block
            width={16}
            height={16}
            alignItems="center"
            justifyContent="center"
            testID={testID}
            {...(dataSet ? webDataSet(dataSet) : {})}
        >
            <Tooltip content={text} size={TooltipV2Size.SM}>
                <HelpCircle size={size} color={color} />
            </Tooltip>
        </Block>
    )
}

HelpIcon.displayName = 'HelpIcon'
