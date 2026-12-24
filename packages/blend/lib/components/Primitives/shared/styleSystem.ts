import type { CSSObject } from 'styled-components'

type SpacingValue = string | number

/**
 * The style props a primitive can accept, and the value type of each.
 *
 * A primitive takes its prop types from this map (`StyleProps<...>`) and its
 * CSS and DOM blocklist from the same list of names (`createStyleSystem`), so a
 * prop cannot be typed but unstyled, or styled but leaked to the DOM.
 */
type StylePropValues = {
    // Positioning
    position: CSSObject['position']
    inset: CSSObject['inset']
    top: CSSObject['top']
    right: CSSObject['right']
    bottom: CSSObject['bottom']
    left: CSSObject['left']
    zIndex: CSSObject['zIndex']
    pointerEvents: CSSObject['pointerEvents']
    opacity: CSSObject['opacity']

    // Layout
    contentCentered: boolean
    display: CSSObject['display']
    flexDirection: CSSObject['flexDirection']
    justifyContent: CSSObject['justifyContent']
    alignItems: CSSObject['alignItems']
    flexWrap: CSSObject['flexWrap']
    flexGrow: CSSObject['flexGrow']
    flexShrink: CSSObject['flexShrink']
    flexBasis: CSSObject['flexBasis']
    gap: CSSObject['gap']
    rowGap: CSSObject['rowGap']
    columnGap: CSSObject['columnGap']
    gridTemplateRows: CSSObject['gridTemplateRows']
    alignContent: CSSObject['alignContent']
    alignSelf: CSSObject['alignSelf']
    justifySelf: CSSObject['justifySelf']

    // Sizing
    width: CSSObject['width']
    height: CSSObject['height']
    size: SpacingValue
    minWidth: CSSObject['minWidth']
    minHeight: CSSObject['minHeight']
    maxWidth: CSSObject['maxWidth']
    maxHeight: CSSObject['maxHeight']

    // Spacing
    padding: SpacingValue
    paddingX: SpacingValue
    paddingY: SpacingValue
    paddingTop: SpacingValue
    paddingBottom: SpacingValue
    paddingLeft: SpacingValue
    paddingRight: SpacingValue
    paddingInlineStart: SpacingValue
    paddingInlineEnd: SpacingValue
    margin: SpacingValue
    marginX: SpacingValue
    marginY: SpacingValue
    marginTop: SpacingValue
    marginBottom: SpacingValue
    marginLeft: SpacingValue
    marginRight: SpacingValue

    // Visual
    color: CSSObject['color']
    backgroundColor: CSSObject['backgroundColor']
    background: CSSObject['background']
    backgroundImage: CSSObject['backgroundImage']
    backgroundSize: CSSObject['backgroundSize']
    border: CSSObject['border']
    borderTop: CSSObject['borderTop']
    borderRight: CSSObject['borderRight']
    borderBottom: CSSObject['borderBottom']
    borderLeft: CSSObject['borderLeft']
    borderRadius: CSSObject['borderRadius']
    borderTopLeftRadius: CSSObject['borderTopLeftRadius']
    borderTopRightRadius: CSSObject['borderTopRightRadius']
    borderBottomLeftRadius: CSSObject['borderBottomLeftRadius']
    borderBottomRightRadius: CSSObject['borderBottomRightRadius']
    boxShadow: CSSObject['boxShadow']
    outline: CSSObject['outline']
    outlineColor: CSSObject['outlineColor']
    outlineWidth: CSSObject['outlineWidth']
    outlineStyle: CSSObject['outlineStyle']
    outlineOffset: CSSObject['outlineOffset']
    overflow: CSSObject['overflow']
    overflowX: CSSObject['overflowX']
    overflowY: CSSObject['overflowY']
    cursor: CSSObject['cursor']
    resize: CSSObject['resize']
    userSelect: CSSObject['userSelect']

    // Text
    fontFamily: CSSObject['fontFamily']
    fontSize: CSSObject['fontSize']
    fontWeight: CSSObject['fontWeight']
    lineHeight: CSSObject['lineHeight']
    letterSpacing: CSSObject['letterSpacing']
    textAlign: CSSObject['textAlign']
    textTransform: CSSObject['textTransform']
    textDecoration: CSSObject['textDecoration']
    textUnderlineOffset: CSSObject['textUnderlineOffset']
    textOverflow: CSSObject['textOverflow']
    whiteSpace: CSSObject['whiteSpace']
    truncate: boolean
    placeholderColor: CSSObject['color']

    // Transform & transition
    transform: CSSObject['transform']
    transformOrigin: CSSObject['transformOrigin']
    backfaceVisibility: CSSObject['backfaceVisibility']
    willChange: CSSObject['willChange']
    transition: CSSObject['transition']
    transitionProperty: CSSObject['transitionProperty']
    transitionDuration: CSSObject['transitionDuration']
    transitionTimingFunction: CSSObject['transitionTimingFunction']
    transitionDelay: CSSObject['transitionDelay']
}

export type StylePropName = keyof StylePropValues

export type StyleProps<K extends StylePropName> = {
    [P in K]?: StylePropValues[P]
}

type StyleValue = string | number | boolean

/**
 * Props that do not map to the single CSS property of the same name. Every
 * other prop does.
 */
const EXPANSIONS: Partial<
    Record<StylePropName, (value: StyleValue) => CSSObject>
> = {
    contentCentered: () => ({
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    }),
    size: (value) => ({ width: value, height: value }) as CSSObject,
    paddingX: (value) =>
        ({ paddingLeft: value, paddingRight: value }) as CSSObject,
    paddingY: (value) =>
        ({ paddingTop: value, paddingBottom: value }) as CSSObject,
    marginX: (value) =>
        ({ marginLeft: value, marginRight: value }) as CSSObject,
    marginY: (value) =>
        ({ marginTop: value, marginBottom: value }) as CSSObject,
    truncate: () => ({
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    }),
    placeholderColor: (value) =>
        ({ '&::placeholder': { color: value } }) as CSSObject,
}

/**
 * Props that must be written before others because they set the same CSS
 * property, listed broadest first: the more specific prop wins, whatever order
 * the caller or the primitive lists them in.
 */
const PRECEDENCE: readonly StylePropName[] = [
    'contentCentered',
    'inset',
    'gap',
    'padding',
    'paddingX',
    'paddingY',
    'margin',
    'marginX',
    'marginY',
    'background',
    'backgroundColor',
    'border',
    'borderRadius',
    'outline',
    'overflow',
    'transition',
]

/** Props that are written last because they override what is before them. */
const OVERRIDES: readonly StylePropName[] = ['size', 'truncate']

const rank = (prop: StylePropName): number => {
    const broad = PRECEDENCE.indexOf(prop)
    if (broad !== -1) return broad
    return PRECEDENCE.length + 1 + OVERRIDES.indexOf(prop)
}

const STATE_SELECTORS = {
    _hover: '&:hover',
    /** Radix roving highlight (`[data-highlighted]`), e.g. menu items */
    _highlighted: '&[data-highlighted]',
    _focus: '&:focus',
    _active: '&:active',
    _disabled: '&:disabled',
    _visited: '&:visited',
    _focusVisible: '&:focus-visible',
    _focusWithin: '&:focus-within',
} as const

export type StateName = keyof typeof STATE_SELECTORS

/**
 * `0` is a real value. The rest are how callers and tokens spell "not set"
 * (`border={isOpen && '…'}`), and must not displace a primitive's default.
 */
const isSet = (value: unknown): value is StyleValue =>
    value !== undefined && value !== null && value !== false && value !== ''

type StyleSystemConfig = {
    /** Style props the primitive accepts. */
    props: readonly StylePropName[]
    /** States it supports, in cascade order: a later one wins. */
    states: readonly StateName[]
    /** Props it handles itself, which must also stay out of the DOM. */
    blocked?: readonly string[]
    /** Replaces the default selector where the element cannot match it. */
    selectors?: Partial<Record<StateName, string>>
}

/**
 * Builds a primitive's style functions and DOM prop filter from one prop list.
 */
export const createStyleSystem = ({
    props: propNames,
    states,
    blocked = [],
    selectors = {},
}: StyleSystemConfig) => {
    const ordered = [...propNames].sort((a, b) => rank(a) - rank(b))
    const blockedProps = new Set<string>([...propNames, ...states, ...blocked])

    /** Emits only what the caller passed, never a default. */
    const getStyles = (props: object): CSSObject => {
        const values = props as Record<string, unknown>
        const styles: Record<string, unknown> = {}
        for (const name of ordered) {
            const value = values[name]
            if (!isSet(value)) continue
            const expand = EXPANSIONS[name]
            if (expand) Object.assign(styles, expand(value))
            else styles[name] = value
        }
        return styles as CSSObject
    }

    /**
     * One rule per state passed. Defaults belong to the base styles only: a
     * default repeated here would override the caller's own base value.
     */
    const getStateStyles = (props: object): CSSObject => {
        const values = props as Record<string, object | undefined>
        const styles: CSSObject = {}
        for (const state of states) {
            const stateProps = values[state]
            if (stateProps) {
                const selector = selectors[state] ?? STATE_SELECTORS[state]
                styles[selector] = getStyles(stateProps)
            }
        }
        return styles
    }

    return {
        getStyles,
        getStateStyles,
        shouldForwardProp: (prop: string) => !blockedProps.has(prop),
    }
}
