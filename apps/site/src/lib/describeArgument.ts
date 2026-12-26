/** One line about an argument a handler received, for the events list. */
export const describeArgument = (argument: unknown): string => {
    if (typeof argument === 'object' && argument !== null) {
        if ('nativeEvent' in argument) {
            const { type, target } = argument as unknown as Event
            const value = (target as HTMLInputElement | null)?.value
            return value ? `${type} event, value "${value}"` : `${type} event`
        }
        if (argument instanceof Event) return `${argument.type} event`
    }
    try {
        return JSON.stringify(argument) ?? 'undefined'
    } catch {
        return String(argument)
    }
}
