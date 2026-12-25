import {
    KeyValuePairV2,
    KeyValuePairV2Size,
    KeyValuePairV2StateType,
    type KeyValuePairV2PropTypes,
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

export default definePlayground<KeyValuePairV2PropTypes>({
    name: 'KeyValuePairV2',
    component: KeyValuePairV2,
    initial: { keyString: 'Amount', value: '₹4,999.00' },
    defaults: {
        size: KeyValuePairV2Size.SM,
        keyValuePairState: KeyValuePairV2StateType.vertical,
        textOverflow: 'truncate',
        showTooltipOnTruncate: true,
    },
    controls: {
        ...texts('Content', ['keyString', 'value']),
        size: options('Appearance', { KeyValuePairV2Size }),
        keyValuePairState: options('Layout', { KeyValuePairV2StateType }),
        textOverflow: options('Layout', ['truncate', 'wrap', 'wrap-clamp']),
        maxWidth: text('Layout'),
        maxLines: number('Layout', { min: 1 }),
        ...toggles('Behaviour', ['showTooltipOnTruncate']),
        slots: slot('Slots', {
            as: (right) => ({ value: { right } }),
            asCode: (code) => `{ value: { right: ${code} } }`,
        }),
    },
    presets: {
        Horizontal: { keyValuePairState: KeyValuePairV2StateType.horizontal },
        Truncated: {
            keyString: 'Reference',
            value: 'pay_01J8ZK3Q9V7M2N4X6B8C0D2F4G6H8',
            maxWidth: '180px',
        },
    },
})
