import type { InputFocusStyleV2Tokens } from '../inputV2.focusStyle'
import type { CSSObject } from 'styled-components'
import { BreakpointType } from '../../../breakpoints/breakPoints'
import { InputSizeV2, InputStateV2 } from '../inputV2.types'
import type {
    InputFooterV2Tokens,
    InputLabelsV2Tokens,
    FloatingLabelsV2Tokens,
} from '../inputV2.tokens'

export type NumberInputV2TokensType = {
    gap: CSSObject['gap']
    topContainer: InputLabelsV2Tokens
    inputContainer: {
        placeholder: {
            color: {
                [key in InputStateV2]: CSSObject['color']
            }
            fontSize: {
                [key in InputSizeV2]: CSSObject['fontSize']
            }
            fontWeight: {
                [key in InputSizeV2]: CSSObject['fontWeight']
            }
            lineHeight: {
                [key in InputSizeV2]: CSSObject['lineHeight']
            }
        }
        fontSize: {
            [key in InputSizeV2]: CSSObject['fontSize']
        }
        fontWeight: {
            [key in InputSizeV2]: CSSObject['fontWeight']
        }
        color: {
            [key in InputStateV2]: CSSObject['color']
        }
        borderRadius: {
            [key in InputSizeV2]: CSSObject['borderRadius']
        }
        boxShadow: CSSObject['boxShadow']
        /** Ring and tint on focus. Optional so existing token files stay valid. */
        focusStyle?: InputFocusStyleV2Tokens
        paddingTop: { [key in InputSizeV2]: CSSObject['paddingTop'] }
        paddingRight: { [key in InputSizeV2]: CSSObject['paddingRight'] }
        paddingBottom: { [key in InputSizeV2]: CSSObject['paddingBottom'] }
        paddingLeft: { [key in InputSizeV2]: CSSObject['paddingLeft'] }
        border: {
            [key in InputStateV2]: CSSObject['border']
        }
        lineHeight: {
            [key in InputSizeV2]: CSSObject['lineHeight']
        }

        backgroundColor: {
            [key in InputStateV2]: CSSObject['backgroundColor']
        }
        stepperButton: {
            width: {
                [key in InputSizeV2]: CSSObject['width']
            }
            backgroundColor: {
                [key in InputStateV2]: CSSObject['backgroundColor']
            }
            icon: {
                color: {
                    [key in InputStateV2]: CSSObject['color']
                }
                width: {
                    [key in InputSizeV2]: CSSObject['width']
                }
            }
        }
        slot: {
            left: {
                width: {
                    [key in InputSizeV2]: CSSObject['width']
                }
                height: {
                    [key in InputSizeV2]: CSSObject['height']
                }
                margin: {
                    [key in InputSizeV2]: CSSObject['margin']
                }
            }
            right: {
                width: {
                    [key in InputSizeV2]: CSSObject['width']
                }
                height: {
                    [key in InputSizeV2]: CSSObject['height']
                }
                margin: {
                    [key in InputSizeV2]: CSSObject['margin']
                }
            }
        }
    }
    unit: {
        fontSize: {
            [key in InputSizeV2]: CSSObject['fontSize']
        }
        fontWeight: {
            [key in InputSizeV2]: CSSObject['fontWeight']
        }
        paddingTop: { [key in InputSizeV2]: CSSObject['paddingTop'] }
        paddingRight: { [key in InputSizeV2]: CSSObject['paddingRight'] }
        paddingBottom: { [key in InputSizeV2]: CSSObject['paddingBottom'] }
        paddingLeft: { [key in InputSizeV2]: CSSObject['paddingLeft'] }
        borderRadius: { [key in InputSizeV2]: CSSObject['borderRadius'] }
        border: {
            [key in InputStateV2]: CSSObject['border']
        }
        color: {
            [key in InputStateV2]: CSSObject['color']
        }
    }
    floatingLabels: FloatingLabelsV2Tokens
    bottomContainer: InputFooterV2Tokens
}
export type ResponsiveNumberInputV2Tokens = {
    [key in keyof BreakpointType]: NumberInputV2TokensType
}
