import { Breadcrumb, type BreadcrumbProps } from '@juspay/blend-design-system'
import { definePlayground, json, toggle } from '../../engine/definePlayground'

export default definePlayground<BreadcrumbProps>({
    name: 'Breadcrumb',
    component: Breadcrumb,
    initial: {
        items: [
            { label: 'Home', href: '#/v1/Breadcrumb' },
            { label: 'Payments', href: '#/v1/Breadcrumb' },
            { label: 'Orders', href: '#/v1/Breadcrumb' },
            { label: 'order_81723', href: '#/v1/Breadcrumb' },
        ],
    },
    controls: {
        skeleton: toggle('State', {
            as: (show) => ({ show, variant: 'pulse' as const }),
            asCode: (code) => `{ show: ${code}, variant: 'pulse' }`,
        }),
        items: json('Data'),
    },
})
