import {
    SelectListV2,
    SelectV2Size,
    SelectV2Variant,
    type SelectListV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    numbers,
    omit,
    options,
    showObject,
    text,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { GATEWAY_GROUPS, MANY_GATEWAYS, SELECT_OMISSIONS } from '../data'
import { FIRST_PAGE, infiniteScroll, withPaging } from '../paging'

export default definePlayground<SelectListV2Props>({
    name: 'SelectListV2',
    component: withPaging(SelectListV2),
    initial: {
        label: 'Primary gateway',
        selected: 'hdfc',
        items: GATEWAY_GROUPS,
    },
    defaults: { size: SelectV2Size.MD, variant: SelectV2Variant.CONTAINER },
    controls: {
        hasMore: infiniteScroll(),
        ...texts('Content', ['label', 'customValueLabel']),
        size: options('Appearance', { SelectV2Size }),
        variant: options('Appearance', { SelectV2Variant }),
        selected: text('State'),
        ...toggles('State', ['disabled']),
        skeleton: showObject('State'),
        search: showObject('Behaviour'),
        ...toggles('Behaviour', [
            'allowDeselect',
            'allowCustomValue',
            'enableVirtualization',
        ]),
        ...numbers('Behaviour', [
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
    bind: { onSelect: (selected) => ({ selected }) },
    events: ['onEndReached'],
    presets: {
        Searchable: { search: true },
        'Infinite scroll': {
            items: FIRST_PAGE,
            selected: '',
            hasMore: true,
            maxHeight: 240,
        },
        '500 virtualised items': {
            items: MANY_GATEWAYS,
            selected: '',
            enableVirtualization: true,
            maxHeight: 240,
        },
    },
    previewWidth: '320px',
    code: controlledCode('selected', 'onSelect'),
})
