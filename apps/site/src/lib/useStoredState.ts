import { useCallback, useState } from 'react'

/** `useState` that survives a reload. Values outside `allowed` are ignored. */
export const useStoredState = <T extends string>(
    key: string,
    allowed: readonly T[],
    fallback: T
) => {
    const storageKey = `blend-playground:${key}`
    const [value, setValue] = useState<T>(() => {
        const stored = window.localStorage.getItem(storageKey)
        return allowed.find((option) => option === stored) ?? fallback
    })

    const store = useCallback(
        (next: T) => {
            setValue(next)
            window.localStorage.setItem(storageKey, next)
        },
        [storageKey]
    )

    return [value, store] as const
}
