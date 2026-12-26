import { useSyncExternalStore } from 'react'
import { type ComponentSet, toHref } from '../catalog'

const subscribe = (onChange: () => void) => {
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
}

const getHash = () => window.location.hash

export type Route = {
    set: ComponentSet
    /** Missing on a set's overview page. */
    name?: string
    isUnknown: boolean
}

/** Reads `#/v2/ButtonV2`. An empty hash is the V2 overview. */
export const useRoute = (): Route => {
    const hash = useSyncExternalStore(subscribe, getHash)
    const match = /^#\/(v1|v2)(?:\/(\w+))?\/?$/.exec(hash)
    if (match) {
        return {
            set: match[1] as ComponentSet,
            name: match[2],
            isUnknown: false,
        }
    }
    return { set: 'v2', isUnknown: hash !== '' && hash !== '#' }
}

export const navigate = (set: ComponentSet, name?: string) => {
    window.location.hash = toHref(set, name)
}
