import {
    KeyValuePair,
    KeyValuePairSize,
    KeyValuePairStateType,
    type KeyValuePairPropTypes,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    number,
    options,
    slot,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<KeyValuePairPropTypes, object>({
    name: 'KeyValuePair',
    component: KeyValuePair,
    initial: { keyString: 'Amount', value: '₹4,999.00' },
    defaults: {
        size: KeyValuePairSize.SMALL,
        keyValuePairState: KeyValuePairStateType.vertical,
        textOverflow: 'truncate',
        showTooltipOnTruncate: true,
    },
    controls: {
        ...texts('Content', ['keyString', 'value']),
        size: options('Appearance', { KeyValuePairSize }),
        keyValuePairState: options('Layout', { KeyValuePairStateType }),
        textOverflow: options('Layout', ['truncate', 'wrap', 'wrap-clamp']),
        maxWidth: text('Layout'),
        maxLines: number('Layout', { min: 1 }),
        ...toggles('Behaviour', ['showTooltipOnTruncate']),
        keySlot: slot('Slots'),
        valueLeftSlot: slot('Slots'),
        valueRightSlot: slot('Slots'),
    },
    presets: {
        Horizontal: { keyValuePairState: KeyValuePairStateType.horizontal },
        Truncated: {
            keyString: 'Reference',
            value: 'pay_01J8ZK3Q9V7M2N4X6B8C0D2F4G6H8',
            maxWidth: '180px',
        },
    },
})
