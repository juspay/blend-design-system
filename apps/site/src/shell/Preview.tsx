import Block from '../../../../packages/blend/lib/components/Primitives/Block/Block'
import type { Playground, PlaygroundValues } from '../engine/definePlayground'
import { usePalette } from '../engine/usePalette'

export const Preview = ({
    playground,
    props,
    set,
}: {
    playground: Playground
    props: PlaygroundValues
    set: (values: PlaygroundValues) => void
}) => {
    const { text, canvas } = usePalette()
    const { component: Component, render, previewWidth } = playground
    return (
        <Block
            data-preview
            display="flex"
            alignItems="safe center"
            justifyContent="safe center"
            minHeight={200}
            maxHeight="45vh"
            padding={32}
            backgroundColor={canvas}
            color={text}
            overflow="auto"
        >
            <Block width={previewWidth} maxWidth="100%">
                {render ? render(props, set) : <Component {...props} />}
            </Block>
        </Block>
    )
}
