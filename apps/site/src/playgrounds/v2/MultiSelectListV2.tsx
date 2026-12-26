import {
    MultiSelectListV2,
    SelectV2Size,
    SelectV2Variant,
    type MultiSelectListV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    list,
    numbers,
    omit,
    options,
    showObject,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { GATEWAY_GROUPS, MANY_GATEWAYS, SELECT_OMISSIONS } from '../data'
import { FIRST_PAGE, infiniteScroll, withPaging } from '../paging'

export default definePlayground<MultiSelectListV2Props>({
    name: 'MultiSelectListV2',
    component: withPaging(MultiSelectListV2),
    initial: {
        label: 'Gateways',
        selectedValues: ['hdfc'],
        items: GATEWAY_GROUPS,
    },
    defaults: { size: SelectV2Size.MD, variant: SelectV2Variant.CONTAINER },
    controls: {
        hasMore: infiniteScroll(),
        ...texts('Content', [
            'label',
            'selectAllText',
            'clearAllText',
            'customValueLabel',
        ]),
        size: options('Appearance', { SelectV2Size }),
        variant: options('Appearance', { SelectV2Variant }),
        selectedValues: list('State'),
        ...toggles('State', ['disabled']),
        skeleton: showObject('State'),
        search: showObject('Behaviour'),
        ...toggles('Behaviour', [
            'enableSelectAll',
            'showClearAll',
            'allowCustomValue',
            'enableVirtualization',
        ]),
        ...numbers('Behaviour', [
            'maxSelections',
            'virtualListItemHeight',
            'virtualListOverscan',
        ]),
        ...numbers('Layout', ['maxHeight']),
        items: json('Data'),
        name: omit('The form field name. It has no visible effect.'),
        isLoadingMore: omit(SELECT_OMISSIONS.loadingComponent),
        endReachedThreshold: omit(SELECT_OMISSIONS.endReachedThreshold),
        loadingComponent: omit(SELECT_OMISSIONS.loadingComponent),
    },
    bind: { onSelectionChange: (selectedValues) => ({ selectedValues }) },
    events: ['onEndReached'],
    presets: {
        'Select all': { enableSelectAll: true, showClearAll: true },
        'Infinite scroll': {
            items: FIRST_PAGE,
            selectedValues: [],
            hasMore: true,
            maxHeight: 240,
        },
        '500 virtualised items': {
            items: MANY_GATEWAYS,
            selectedValues: [],
            enableVirtualization: true,
            maxHeight: 240,
        },
    },
    previewWidth: '320px',
    code: controlledCode('selectedValues', 'onSelectionChange', {
        type: 'string[]',
    }),
})
