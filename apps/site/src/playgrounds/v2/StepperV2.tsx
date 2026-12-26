import {
    StepperV2,
    StepperV2StepStatus,
    StepperV2Type,
    type StepperV2Props,
    type StepperV2Step,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    options,
    toggle,
} from '../../engine/definePlayground'

const steps: StepperV2Step[] = [
    {
        id: 1,
        title: 'Business details',
        status: StepperV2StepStatus.COMPLETED,
    },
    {
        id: 2,
        title: 'Bank account',
        status: StepperV2StepStatus.CURRENT,
        description: 'Where we send settlements.',
    },
    { id: 3, title: 'Go live', status: StepperV2StepStatus.PENDING },
]

/** Clicking a step makes it current and everything before it complete. */
const goTo = (current: number) =>
    steps.map((step, index) => ({
        ...step,
        status:
            index < current
                ? StepperV2StepStatus.COMPLETED
                : index === current
                  ? StepperV2StepStatus.CURRENT
                  : StepperV2StepStatus.PENDING,
    }))

export default definePlayground<StepperV2Props>({
    name: 'StepperV2',
    component: StepperV2,
    initial: { steps, clickable: true },
    defaults: { stepperType: StepperV2Type.HORIZONTAL },
    controls: {
        stepperType: options('Appearance', { StepperV2Type }),
        clickable: toggle('Behaviour'),
        steps: json('Data', { enums: { status: { StepperV2StepStatus } } }),
    },
    bind: { onStepClick: (index) => ({ steps: goTo(index) }) },
    events: ['onSubstepClick'],
    presets: {
        Vertical: { stepperType: StepperV2Type.VERTICAL },
        'With substeps': {
            stepperType: StepperV2Type.VERTICAL,
            steps: steps.map((step) =>
                step.id === 2
                    ? {
                          ...step,
                          isExpandable: true,
                          isExpanded: true,
                          substeps: [
                              { id: 1, title: 'Account number' },
                              { id: 2, title: 'Verify deposit' },
                          ],
                      }
                    : step
            ),
        },
    },
    previewWidth: '640px',
    code: { props: { onStepClick: '(index) => console.log(index)' } },
})
