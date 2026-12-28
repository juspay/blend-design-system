import {
    Stepper,
    StepperType,
    StepState,
    type Step,
    type StepperProps,
} from '@juspay/blend-design-system'
import {
    definePlayground,
    json,
    options,
    toggle,
} from '../../engine/definePlayground'

const steps: Step[] = [
    { id: 1, title: 'Business details', status: StepState.COMPLETED },
    {
        id: 2,
        title: 'Bank account',
        status: StepState.CURRENT,
        description: 'Where we send settlements.',
    },
    { id: 3, title: 'Go live', status: StepState.PENDING },
]

/** Clicking a step makes it current and everything before it complete. */
const goTo = (current: number) =>
    steps.map((step, index) => ({
        ...step,
        status:
            index < current
                ? StepState.COMPLETED
                : index === current
                  ? StepState.CURRENT
                  : StepState.PENDING,
    }))

export default definePlayground<StepperProps>({
    name: 'Stepper',
    component: Stepper,
    initial: { steps, clickable: true },
    defaults: { stepperType: StepperType.HORIZONTAL },
    controls: {
        stepperType: options('Appearance', { StepperType }),
        clickable: toggle('Behaviour'),
        steps: json('Data', { enums: { status: { StepState } } }),
    },
    bind: { onStepClick: (index) => ({ steps: goTo(index) }) },
    events: ['onSubstepClick'],
    presets: {
        Vertical: { stepperType: StepperType.VERTICAL },
        'With substeps': {
            stepperType: StepperType.VERTICAL,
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
