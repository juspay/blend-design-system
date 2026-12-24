import { Skeleton, type SkeletonProps } from '@juspay/blend-design-system'
import type { BlockProps } from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import {
    definePlayground,
    omit,
    options,
    texts,
    toggles,
} from '../../engine/definePlayground'

export default definePlayground<SkeletonProps, BlockProps>({
    name: 'Skeleton',
    component: Skeleton,
    initial: { loading: true, width: '240px', height: '16px' },
    defaults: { variant: 'pulse', shape: 'rectangle', animate: true },
    controls: {
        variant: options('Appearance', ['pulse', 'wave', 'shimmer']),
        shape: options('Appearance', ['rectangle', 'circle', 'rounded']),
        ...toggles('State', ['loading', 'animate']),
        ...texts('Layout', [
            'width',
            'height',
            'minWidth',
            'maxWidth',
            'minHeight',
            'maxHeight',
        ]),
        'data-testid': omit(
            'An attribute for tests. It has no visible effect.'
        ),
    },
    presets: {
        Avatar: { shape: 'circle', width: '48px', height: '48px' },
        Shimmer: { variant: 'shimmer' },
    },
})
