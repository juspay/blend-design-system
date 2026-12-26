import {
    BreadcrumbV2,
    type BreadcrumbV2Props,
} from '@juspay/blend-design-system'
import { definePlayground, json, number } from '../../engine/definePlayground'

export default definePlayground<BreadcrumbV2Props>({
    name: 'BreadcrumbV2',
    component: BreadcrumbV2,
    initial: {
        items: [
            { label: 'Home', href: '#/v2/BreadcrumbV2' },
            { label: 'Payments', href: '#/v2/BreadcrumbV2' },
            { label: 'Orders', href: '#/v2/BreadcrumbV2' },
            { label: 'order_81723', href: '#/v2/BreadcrumbV2' },
        ],
    },
    defaults: { maxItems: 4 },
    controls: {
        maxItems: number('Behaviour', { min: 1 }),
        items: json('Data'),
    },
    presets: { Collapsed: { maxItems: 2 } },
})
