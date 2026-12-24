import {
    Button,
    ButtonGroup,
    ButtonType,
    type ButtonGroupProps,
} from '@juspay/blend-design-system'
import { definePlayground, omit, toggle } from '../../engine/definePlayground'

export default definePlayground<ButtonGroupProps, object>({
    name: 'ButtonGroup',
    component: ButtonGroup,
    initial: { stacked: true },
    controls: {
        stacked: toggle('Appearance'),
        children: omit('Three Button elements. See Button for their props.'),
    },
    render: (props) => (
        <ButtonGroup {...props}>
            <Button text="Day" buttonType={ButtonType.SECONDARY} />
            <Button text="Week" buttonType={ButtonType.SECONDARY} />
            <Button text="Month" buttonType={ButtonType.SECONDARY} />
        </ButtonGroup>
    ),
    code: {
        imports: ['Button', 'ButtonType'],
        props: {
            children: ['Day', 'Week', 'Month']
                .map(
                    (label) =>
                        `<Button text="${label}" buttonType={ButtonType.SECONDARY} />`
                )
                .join('\n'),
        },
    },
})
