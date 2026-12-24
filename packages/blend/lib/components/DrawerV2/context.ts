import { createContext, useContext } from 'react'
import type { DrawerV2Direction } from './drawerV2.tokens.types'
import { DrawerV2Variant } from './types'

type DrawerV2ContextValue = {
    variant: DrawerV2Variant
    direction: DrawerV2Direction
    hasSnapPoints: boolean
}

export const DrawerV2Context = createContext<DrawerV2ContextValue>({
    variant: DrawerV2Variant.HEADLESS,
    direction: 'bottom',
    hasSnapPoints: false,
})

export const useDrawerV2Context = () => useContext(DrawerV2Context)
