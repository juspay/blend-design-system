import type { ButtonHTMLAttributes } from 'react'
import {
    MultiSelectV2,
    MultiSelectV2Alignment,
    MultiSelectV2SelectionTagType,
    MultiSelectV2Side,
    MultiSelectV2Size,
    MultiSelectV2Variant,
    type MultiSelectV2Props,
} from '@juspay/blend-design-system'
import {
    action,
    controlledCode,
    definePlayground,
    errorMessage,
    json,
    list,
    numbers,
    omit,
    options,
    showObject,
    slot,
    texts,
    toggles,
} from '../../engine/definePlayground'
import { GATEWAY_GROUPS, MANY_GATEWAYS, SELECT_OMISSIONS } from '../data'
import {
    FIRST_PAGE,
    infiniteScroll,
    withPaging,
    NEEDS_VIRTUALIZATION,
} from '../paging'

export default definePlayground<
    MultiSelectV2Props,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'MultiSelectV2',
    component: withPaging(MultiSelectV2),
    initial: {
        label: 'Gateways',
        placeholder: 'Select gateways',
        selectedValues: ['hdfc'],
        items: GATEWAY_GROUPS,
    },
    defaults: {
        size: MultiSelectV2Size.MD,
        variant: MultiSelectV2Variant.CONTAINER,
        selectionTagType: MultiSelectV2SelectionTagType.COUNT,
        usePanelOnMobile: true,
        search: true,
        showClearButton: true,
    },
    controls: {
        hasMore: infiniteScroll(NEEDS_VIRTUALIZATION),
        ...texts('Content', [
            'label',
            'subLabel',
            'placeholder',
            'hintText',
            'helpIconText',
            'selectAllText',
            'customValueLabel',
        ]),
        primaryAction: action('Content', 'primaryAction'),
        secondaryAction: action('Content', 'secondaryAction'),
        size: options('Appearance', { MultiSelectV2Size }),
        variant: options('Appearance', { MultiSelectV2Variant }),
        selectionTagType: options('Appearance', {
            MultiSelectV2SelectionTagType,
        }),
        ...toggles('Appearance', [
            'inline',
            'showItemDividers',
            'showHeaderBorder',
        ]),
        selectedValues: list('State'),
        error: errorMessage('State'),
        ...toggles('State', ['required', 'disabled']),
        skeleton: showObject('State'),
        search: showObject('Behaviour'),
        ...toggles('Behaviour', [
            'enableSelectAll',
            'showClearButton',
            'showActionButtons',
            'allowCustomValue',
            'enableVirtualization',
            'usePanelOnMobile',
        ]),
        ...numbers('Behaviour', [
            'maxSelections',
            'virtualListItemHeight',
            'virtualListOverscan',
        ]),
        slot: slot('Slots'),
        menuFooter: slot('Slots'),
        items: json('Data'),
        triggerDimensions: json('Data'),
        menuDimensions: json('Data'),
        menuPosition: json('Data', {
            enums: {
                alignment: { MultiSelectV2Alignment },
                side: { MultiSelectV2Side },
            },
        }),
        customTrigger: omit('Takes a whole element in place of the trigger.'),
        multiSelectGroupPosition: omit('Set by the group around the select.'),
        itemsToRender: omit('Only applies to a virtualised list.'),
        endReachedThreshold: omit(SELECT_OMISSIONS.endReachedThreshold),
        loadingComponent: omit(SELECT_OMISSIONS.loadingComponent),
    },
    bind: { onSelectionChange: (selectedValues) => ({ selectedValues }) },
    events: ['onEndReached', 'onOpenChange'],
    presets: {
        'Select all': { enableSelectAll: true },
        Error: { selectedValues: [], error: 'Choose at least one gateway.' },
        'Infinite scroll': {
            items: FIRST_PAGE,
            selectedValues: [],
            hasMore: true,
            enableVirtualization: true,
        },
        '500 virtualised items': {
            items: MANY_GATEWAYS,
            selectedValues: [],
            enableVirtualization: true,
        },
    },
    previewWidth: '320px',
    code: controlledCode('selectedValues', 'onSelectionChange', {
        type: 'string[]',
    }),
})
