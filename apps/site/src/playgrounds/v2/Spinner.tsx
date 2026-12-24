import { Spinner, type SpinnerProps } from '@juspay/blend-design-system'
import type { BlockProps } from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import Block from '../../../../../packages/blend/lib/components/Primitives/Block/Block'
import {
    definePlayground,
    options,
    text,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<SpinnerProps, BlockProps>({
    name: 'Spinner',
    component: Spinner,
    initial: { label: 'Loading payments' },
    defaults: { size: 'md', color: 'default' },
    controls: {
        label: text('Content'),
        size: options('Appearance', ['sm', 'md', 'lg']),
        color: options('Appearance', ['default', 'primary', 'inverse']),
        overlay: toggle('Behaviour'),
    },
    previewWidth: '100%',
    // An overlay fills its nearest positioned ancestor.
    render: (props) => (
        <Block
            position="relative"
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={120}
        >
            <Spinner {...props} />
        </Block>
    ),
})
