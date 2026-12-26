import type { ButtonHTMLAttributes } from 'react'
import {
    SingleSelectV2,
    SingleSelectV2Size,
    SingleSelectV2Variant,
    type SingleSelectV2Props,
} from '@juspay/blend-design-system'
import {
    controlledCode,
    definePlayground,
    json,
    number,
    omit,
    options,
    slot,
    text,
    toggle,
} from '../../engine/definePlayground'
import { GATEWAY_GROUPS, MANY_GATEWAYS, SELECT_OMISSIONS } from '../data'
import {
    FIRST_PAGE,
    infiniteScroll,
    withPaging,
    NEEDS_VIRTUALIZATION,
} from '../paging'

export default definePlayground<
    SingleSelectV2Props,
    ButtonHTMLAttributes<HTMLButtonElement>
>({
    name: 'SingleSelectV2',
    component: withPaging(SingleSelectV2),
    initial: {
        label: 'Primary gateway',
        placeholder: 'Select a gateway',
        hintText: 'Payments try this gateway first.',
        selected: '',
        items: GATEWAY_GROUPS,
    },
    defaults: {
        size: SingleSelectV2Size.MD,
        variant: SingleSelectV2Variant.CONTAINER,
        usePanelOnMobile: true,
    },
    controls: {
        hasMore: infiniteScroll(NEEDS_VIRTUALIZATION),
        label: text('Content'),
        subLabel: text('Content'),
        placeholder: text('Content'),
        hintText: text('Content'),
        helpIconText: text('Content'),
        customValueLabel: text('Content'),
        size: options('Appearance', { SingleSelectV2Size }),
        variant: options('Appearance', { SingleSelectV2Variant }),
        inline: toggle('Appearance'),
        selected: text('State'),
        error: text('State', {
            as: (message) => ({ show: true, message }),
            asCode: (message) => `{ show: true, message: ${message} }`,
        }),
        required: toggle('State'),
        disabled: toggle('State'),
        skeleton: toggle('State', {
            as: (show) => ({ show }),
            asCode: () => '{ show: true }',
        }),
        search: toggle('Behaviour', {
            as: (show) => ({ show }),
            asCode: () => '{ show: true }',
        }),
        allowCustomValue: toggle('Behaviour'),
        enableVirtualization: toggle('Behaviour'),
        usePanelOnMobile: toggle('Behaviour'),
        virtualListItemHeight: number('Behaviour', { min: 1 }),
        virtualListOverscan: number('Behaviour', { min: 0 }),
        slot: slot('Slots'),
        menuFooter: slot('Slots'),
        items: json('Data'),
        triggerDimensions: json('Data'),
        menuDimensions: json('Data'),
        menuPosition: json('Data'),
        open: omit(
            'Controls the menu from outside. Left unset so that clicking opens it.'
        ),
        customTrigger: omit('Takes a whole element in place of the trigger.'),
        singleSelectGroupPosition: omit('Set by the group around the select.'),
        endReachedThreshold: omit(SELECT_OMISSIONS.endReachedThreshold),
        loadingComponent: omit(SELECT_OMISSIONS.loadingComponent),
    },
    bind: { onSelect: (selected) => ({ selected }) },
    events: ['onEndReached', 'onOpenChange'],
    presets: {
        Searchable: { search: true },
        Error: { error: 'Choose a gateway to continue.' },
        'Infinite scroll': {
            items: FIRST_PAGE,
            selected: '',
            hasMore: true,
            enableVirtualization: true,
        },
        '500 virtualised items': {
            items: MANY_GATEWAYS,
            enableVirtualization: true,
            search: true,
        },
    },
    previewWidth: '320px',
    code: controlledCode('selected', 'onSelect'),
})
