import {
    ButtonGroupV2,
    ButtonV2,
    ButtonV2Type,
    type ButtonGroupV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    number,
    omit,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<ButtonGroupV2Props, object>({
    name: 'ButtonGroupV2',
    component: ButtonGroupV2,
    initial: { stacked: true },
    controls: {
        stacked: toggle('Appearance'),
        gap: number('Layout', { min: 0 }),
        children: omit(
            'Three ButtonV2 elements. See ButtonV2 for their props.'
        ),
    },
    presets: { 'Separate buttons': { stacked: false, gap: 12 } },
    render: (props) => (
        <ButtonGroupV2 {...props}>
            <ButtonV2 text="Day" buttonType={ButtonV2Type.SECONDARY} />
            <ButtonV2 text="Week" buttonType={ButtonV2Type.SECONDARY} />
            <ButtonV2 text="Month" buttonType={ButtonV2Type.SECONDARY} />
        </ButtonGroupV2>
    ),
    code: {
        imports: ['ButtonV2', 'ButtonV2Type'],
        props: {
            children: ['Day', 'Week', 'Month']
                .map(
                    (label) =>
                        `<ButtonV2 text="${label}" buttonType={ButtonV2Type.SECONDARY} />`
                )
                .join('\n'),
        },
    },
})
