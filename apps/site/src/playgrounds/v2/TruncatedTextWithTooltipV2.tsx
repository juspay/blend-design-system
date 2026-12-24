import type { ComponentProps } from 'react'
import {
    TooltipV2Align,
    TooltipV2Side,
    TooltipV2Size,
    TruncatedTextWithTooltipV2,
} from '@juspay/blend-design-system'
import Block from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import {
    definePlayground,
    number,
    omit,
    options,
    texts,
    toggle,
} from '../../engine/definePlayground'

const TEST_HOOK = 'An attribute for tests. It has no visible effect.'

export default definePlayground<
    ComponentProps<typeof TruncatedTextWithTooltipV2>
>({
    name: 'TruncatedTextWithTooltipV2',
    component: TruncatedTextWithTooltipV2,
    initial: { text: 'pay_01J8ZK3Q9V7M2N4X6B8C0D2F4G6H8J0' },
    defaults: {
        side: TooltipV2Side.RIGHT,
        align: TooltipV2Align.CENTER,
        size: TooltipV2Size.SM,
        delayDuration: 500,
        offset: 8,
    },
    controls: {
        ...texts('Content', ['text', 'tooltipContent']),
        size: options('Appearance', { TooltipV2Size }),
        disabled: toggle('State'),
        delayDuration: number('Behaviour', { min: 0, step: 100 }),
        side: options('Layout', { TooltipV2Side }),
        align: options('Layout', { TooltipV2Align }),
        offset: number('Layout'),
        'data-element': omit(TEST_HOOK),
        'data-id': omit(TEST_HOOK),
    },
    presets: { 'Short text': { text: 'pay_01J8' } },
    // The text only truncates inside something narrower than itself.
    render: (props) => (
        <Block width={180}>
            <TruncatedTextWithTooltipV2 {...props} />
        </Block>
    ),
})
