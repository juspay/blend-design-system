import { Platform } from 'react-native'

/**
 * A `dataSet` as components build it: keys are camelCase (`pathState` →
 * `data-path-state`), and an `undefined` value means "no attribute", the way
 * web Blend leaves out `data-x={undefined}`.
 */
export type WebDataSet = Record<string, string | number | undefined>

/**
 * Spread onto a host component to render `data-*` attributes on
 * react-native-web, which turns its `dataSet` prop into them
 * (`{ pathState: 'active' }` → `data-path-state="active"`). Returns nothing
 * on iOS/Android, where `dataSet` is not a View prop, so native renders are
 * unchanged.
 *
 * Components use it to emit the same `data-*` attributes as their web Blend
 * counterpart, so selectors written against web Blend (test automation, QA
 * scripts) keep matching when a screen moves to blend-native on the web.
 * Undefined values are dropped and numbers become strings, so the result
 * only holds attributes that are really there.
 *
 * The result is spread rather than typed as a prop because `dataSet` isn't
 * part of React Native's `ViewProps`; JSX spreads skip excess-property
 * checks, which is what lets it through to react-native-web.
 */
export function webDataSet(dataSet: WebDataSet): {
    dataSet?: Record<string, string>
} {
    if (Platform.OS !== 'web') return {}
    const defined: Record<string, string> = {}
    for (const key of Object.keys(dataSet)) {
        const value = dataSet[key]
        if (value !== undefined) defined[key] = String(value)
    }
    return { dataSet: defined }
}
