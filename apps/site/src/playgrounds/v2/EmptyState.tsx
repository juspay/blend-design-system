import { EmptyState, type EmptyStateProps } from '@juspay/blend-design-system'
import type { BlockProps } from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import {
    action,
    definePlayground,
    options,
    slot,
    texts,
} from '../../engine/definePlayground'

export default definePlayground<EmptyStateProps, BlockProps>({
    name: 'EmptyState',
    component: EmptyState,
    initial: {
        title: 'No refunds yet',
        description: 'Refunds you issue will show up here.',
        primaryAction: 'Issue refund',
    },
    defaults: { size: 'md' },
    controls: {
        ...texts('Content', ['title', 'description']),
        primaryAction: action('Content', 'primaryAction', 'label'),
        secondaryAction: action('Content', 'secondaryAction', 'label'),
        size: options('Appearance', ['sm', 'md', 'lg']),
        illustration: slot('Slots'),
    },
    presets: { 'Two actions': { secondaryAction: 'Learn more' } },
})
