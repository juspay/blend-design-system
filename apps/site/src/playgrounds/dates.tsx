import { Badge, BadgeSize } from '@juspay/blend-design-system'

const isWeekend = (date: Date) => [0, 6].includes(date.getDay())

export const NO_WEEKENDS = {
    value: isWeekend,
    code: '(date) => [0, 6].includes(date.getDay())',
}

export const MONDAY_COUNTS = {
    value: ({ date }: { date: Date }) =>
        date.getDay() === 1 ? <Badge count={3} size={BadgeSize.SM} /> : null,
    code: `({ date }) =>
    date.getDay() === 1 ? <Badge count={3} size={BadgeSize.SM} /> : null`,
    imports: ['Badge', 'BadgeSize'],
}
