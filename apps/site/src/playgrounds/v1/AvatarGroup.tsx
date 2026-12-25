import {
    AvatarGroup,
    AvatarShape,
    AvatarSize,
    type AvatarGroupProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    number,
    options,
    showObject,
} from '../../engine/definePlayground'

export default definePlayground<AvatarGroupProps>({
    name: 'AvatarGroup',
    component: AvatarGroup,
    initial: {
        avatars: [
            { id: 1, alt: 'Asha Rao', fallback: 'AR' },
            { id: 2, alt: 'Dev Patel', fallback: 'DP' },
            { id: 3, alt: 'Mei Lin', fallback: 'ML' },
            { id: 4, alt: 'Omar Aziz', fallback: 'OA' },
        ],
        maxCount: 3,
        selectedAvatarIds: [],
    },
    defaults: { size: AvatarSize.MD, shape: AvatarShape.CIRCULAR },
    controls: {
        size: options('Appearance', { AvatarSize }),
        shape: options('Appearance', { AvatarShape }),
        skeleton: showObject('State'),
        maxCount: number('Behaviour', { min: 1 }),
        avatars: json('Data'),
        selectedAvatarIds: json('Data'),
    },
    bind: {
        onSelectionChange: (selectedAvatarIds) => ({ selectedAvatarIds }),
    },
    code: {
        setup: ({ value }) =>
            `const [selected, setSelected] = useState<(string | number)[]>(${value('selectedAvatarIds') ?? '[]'})`,
        props: {
            selectedAvatarIds: 'selected',
            onSelectionChange: 'setSelected',
        },
    },
})
