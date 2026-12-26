import {
    TagGroupV2,
    TagV2,
    TagV2Color,
    type TagGroupV2Props,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    number,
    omit,
    toggle,
} from '../../engine/definePlayground'

export default definePlayground<TagGroupV2Props, object>({
    name: 'TagGroupV2',
    component: TagGroupV2,
    initial: { stacked: true },
    controls: {
        stacked: toggle('Appearance'),
        gap: number('Layout', { min: 0 }),
        children: omit('Two TagV2 elements. See TagV2 for their props.'),
    },
    presets: { 'Separate tags': { stacked: false, gap: 8 } },
    render: (props) => (
        <TagGroupV2 {...props}>
            <TagV2 text="UPI" color={TagV2Color.PRIMARY} />
            <TagV2 text="1,284" color={TagV2Color.NEUTRAL} />
        </TagGroupV2>
    ),
    code: {
        imports: ['TagV2', 'TagV2Color'],
        props: {
            children: `<TagV2 text="UPI" color={TagV2Color.PRIMARY} />
<TagV2 text="1,284" color={TagV2Color.NEUTRAL} />`,
        },
    },
})
