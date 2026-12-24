import type { ButtonHTMLAttributes } from 'react'
import {
    MultiSelect,
    MultiSelectMenuAlignment,
    MultiSelectMenuSide,
    MultiSelectMenuSize,
    MultiSelectSelectionTagType,
    MultiSelectVariant,
    type MultiSelectProps,
} from '@juspay/blend-design-system'
import {
    action,
    controlledCode,
    definePlayground,
    json,
    list,
    number,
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

const SEARCH = 'For search results fetched from a server.'

export default definePlayground<
    MultiSelectProps,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'MultiSelect',
    component: withPaging(MultiSelect),
    initial: {
        label: 'Gateways',
        placeholder: 'Select gateways',
        selectedValues: ['hdfc'],
        items: GATEWAY_GROUPS,
    },
    defaults: {
        size: MultiSelectMenuSize.MEDIUM,
        variant: MultiSelectVariant.CONTAINER,
        selectionTagType: MultiSelectSelectionTagType.COUNT,
        alignment: MultiSelectMenuAlignment.START,
        enableSearch: true,
        useDrawerOnMobile: true,
        showClearButton: true,
    },
    controls: {
        hasMore: infiniteScroll(NEEDS_VIRTUALIZATION),
        ...texts('Content', [
            'label',
            'sublabel',
            'placeholder',
            'hintText',
            'helpIconHintText',
            'errorMessage',
            'searchPlaceholder',
            'emptyStateText',
            'selectAllText',
            'customValueLabel',
        ]),
        primaryAction: action('Content', 'primaryAction'),
        secondaryAction: action('Content', 'secondaryAction'),
        size: options('Appearance', { MultiSelectMenuSize }),
        variant: options('Appearance', { MultiSelectVariant }),
        selectionTagType: options('Appearance', {
            MultiSelectSelectionTagType,
        }),
        ...toggles('Appearance', [
            'inline',
            'showItemDividers',
            'showHeaderBorder',
        ]),
        selectedValues: list('State'),
        ...toggles('State', ['error', 'required', 'disabled']),
        skeleton: showObject('State'),
        ...toggles('Behaviour', [
            'enableSearch',
            'enableSelectAll',
            'showClearButton',
            'showActionButtons',
            'allowCustomValue',
            'enableVirtualization',
            'useDrawerOnMobile',
        ]),
        ...numbers('Behaviour', [
            'maxSelections',
            'virtualListItemHeight',
            'virtualListOverscan',
        ]),
        alignment: options('Layout', { MultiSelectMenuAlignment }),
        side: options('Layout', { MultiSelectMenuSide }),
        sideOffset: number('Layout'),
        alignOffset: number('Layout'),
        ...numbers('Layout', [
            'height',
            'minMenuWidth',
            'maxMenuWidth',
            'maxMenuHeight',
            'minTriggerWidth',
            'maxTriggerWidth',
        ]),
        ...toggles('Layout', ['fullWidth']),
        slot: slot('Slots'),
        menuFooter: slot('Slots'),
        items: json('Data'),
        searchText: omit(SEARCH),
        isSearchLoading: omit(SEARCH),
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
        Error: {
            selectedValues: [],
            error: true,
            errorMessage: 'Choose at least one gateway.',
        },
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
