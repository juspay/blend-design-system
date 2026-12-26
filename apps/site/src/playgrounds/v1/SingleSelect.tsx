import type { ButtonHTMLAttributes } from 'react'
import {
    SelectMenuAlignment,
    SelectMenuSide,
    SelectMenuSize,
    SelectMenuVariant,
    SingleSelect,
    type SingleSelectProps,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    number,
    numbers,
    omit,
    options,
    showObject,
    slot,
    text,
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
    SingleSelectProps,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'SingleSelect',
    component: withPaging(SingleSelect),
    initial: {
        label: 'Primary gateway',
        placeholder: 'Select a gateway',
        hintText: 'Payments try this gateway first.',
        selected: '',
        items: GATEWAY_GROUPS,
    },
    defaults: {
        size: SelectMenuSize.MEDIUM,
        variant: SelectMenuVariant.CONTAINER,
        alignment: SelectMenuAlignment.START,
        useDrawerOnMobile: true,
    },
    controls: {
        hasMore: infiniteScroll(NEEDS_VIRTUALIZATION),
        ...texts('Content', [
            'label',
            'subLabel',
            'placeholder',
            'hintText',
            'helpIconText',
            'errorMessage',
            'searchPlaceholder',
            'emptyStateText',
            'customValueLabel',
        ]),
        size: options('Appearance', { SelectMenuSize }),
        variant: options('Appearance', { SelectMenuVariant }),
        ...toggles('Appearance', ['inline']),
        selected: text('State'),
        ...toggles('State', ['error', 'required', 'disabled']),
        skeleton: showObject('State'),
        ...toggles('Behaviour', [
            'enableSearch',
            'allowDeselect',
            'allowCustomValue',
            'enableVirtualization',
            'useDrawerOnMobile',
        ]),
        ...numbers('Behaviour', [
            'virtualListItemHeight',
            'virtualListOverscan',
        ]),
        alignment: options('Layout', { SelectMenuAlignment }),
        side: options('Layout', { SelectMenuSide }),
        sideOffset: number('Layout'),
        alignOffset: number('Layout'),
        ...numbers('Layout', [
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
        singleSelectGroupPosition: omit('Set by the group around the select.'),
        endReachedThreshold: omit(SELECT_OMISSIONS.endReachedThreshold),
        loadingComponent: omit(SELECT_OMISSIONS.loadingComponent),
    },
    bind: { onSelect: (selected) => ({ selected }) },
    events: ['onEndReached'],
    presets: {
        Searchable: { enableSearch: true },
        Error: { error: true, errorMessage: 'Choose a gateway to continue.' },
        'Infinite scroll': {
            items: FIRST_PAGE,
            selected: '',
            hasMore: true,
            enableVirtualization: true,
        },
        '500 virtualised items': {
            items: MANY_GATEWAYS,
            enableVirtualization: true,
            enableSearch: true,
        },
    },
    previewWidth: '320px',
    code: controlledCode('selected', 'onSelect'),
})
