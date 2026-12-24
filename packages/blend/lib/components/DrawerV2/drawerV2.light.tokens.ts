import type { FoundationTokenType } from '../../tokens/theme.token'
import type { ResponsiveDrawerV2Tokens } from './drawerV2.tokens.types'

export const getDrawerV2LightTokens = (
    foundationToken: FoundationTokenType
): ResponsiveDrawerV2Tokens => {
    return {
        sm: {
            overlay: {
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                backdropFilter: 'none',
                zIndex: foundationToken.zIndex[100],
            },
            content: {
                backgroundColor: foundationToken.colors.gray[0],
                boxShadow: foundationToken.shadows.lg,
                border: `${foundationToken.border.width[1]} solid ${foundationToken.colors.gray[200]}`,
                zIndex: foundationToken.zIndex[100],
                offset: {
                    top: foundationToken.unit[16],
                    bottom: foundationToken.unit[16],
                    left: foundationToken.unit[0],
                    right: foundationToken.unit[0],
                },
                borderRadius: {
                    top: foundationToken.border.radius[16],
                    bottom: foundationToken.border.radius[16],
                    left: foundationToken.border.radius[0],
                    right: foundationToken.border.radius[0],
                },
                width: '400px',
                maxWidth: '100%',
                maxHeight: '85vh',
                snapPointMaxSize: '97%',
            },
            handle: {
                backgroundColor: foundationToken.colors.gray[300],
                borderRadius: foundationToken.border.radius.full,
                width: foundationToken.unit[48],
                height: foundationToken.unit[6],
                marginTop: foundationToken.unit[14],
                marginBottom: foundationToken.unit[14],
            },
            header: {
                paddingTop: foundationToken.unit[16],
                paddingRight: foundationToken.unit[16],
                paddingBottom: foundationToken.unit[16],
                paddingLeft: foundationToken.unit[16],
                gap: foundationToken.unit[4],
                title: {
                    color: foundationToken.colors.gray[700],
                    fontSize: foundationToken.font.size.body.md.fontSize,
                    fontWeight: foundationToken.font.weight[600],
                    lineHeight: foundationToken.font.size.body.md.lineHeight,
                },
                description: {
                    color: foundationToken.colors.gray[600],
                    fontSize: foundationToken.font.size.body.sm.fontSize,
                    fontWeight: foundationToken.font.weight[400],
                    lineHeight: foundationToken.font.size.body.sm.lineHeight,
                },
            },
            body: {
                paddingTop: foundationToken.unit[16],
                paddingRight: foundationToken.unit[16],
                paddingBottom: foundationToken.unit[16],
                paddingLeft: foundationToken.unit[16],
                color: foundationToken.colors.gray[700],
            },
            footer: {
                paddingTop: foundationToken.unit[16],
                paddingRight: foundationToken.unit[16],
                paddingBottom: foundationToken.unit[16],
                paddingLeft: foundationToken.unit[16],
                gap: foundationToken.unit[12],
            },
        },
        lg: {
            overlay: {
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                backdropFilter: 'none',
                zIndex: foundationToken.zIndex[100],
            },
            content: {
                backgroundColor: foundationToken.colors.gray[0],
                boxShadow: foundationToken.shadows.lg,
                border: `${foundationToken.border.width[1]} solid ${foundationToken.colors.gray[200]}`,
                zIndex: foundationToken.zIndex[100],
                offset: {
                    top: foundationToken.unit[0],
                    bottom: foundationToken.unit[0],
                    left: foundationToken.unit[0],
                    right: foundationToken.unit[0],
                },
                borderRadius: {
                    top: `0 0 ${foundationToken.border.radius[16]} ${foundationToken.border.radius[16]}`,
                    bottom: `${foundationToken.border.radius[16]} ${foundationToken.border.radius[16]} 0 0`,
                    left: foundationToken.border.radius[0],
                    right: foundationToken.border.radius[0],
                },
                width: '400px',
                maxWidth: '100%',
                maxHeight: '85vh',
                snapPointMaxSize: '97%',
            },
            handle: {
                backgroundColor: foundationToken.colors.gray[300],
                borderRadius: foundationToken.border.radius.full,
                width: foundationToken.unit[48],
                height: foundationToken.unit[6],
                marginTop: foundationToken.unit[14],
                marginBottom: foundationToken.unit[14],
            },
            header: {
                paddingTop: foundationToken.unit[20],
                paddingRight: foundationToken.unit[20],
                paddingBottom: foundationToken.unit[20],
                paddingLeft: foundationToken.unit[20],
                gap: foundationToken.unit[4],
                title: {
                    color: foundationToken.colors.gray[700],
                    fontSize: foundationToken.font.size.body.lg.fontSize,
                    fontWeight: foundationToken.font.weight[600],
                    lineHeight: foundationToken.font.size.body.lg.lineHeight,
                },
                description: {
                    color: foundationToken.colors.gray[600],
                    fontSize: foundationToken.font.size.body.md.fontSize,
                    fontWeight: foundationToken.font.weight[400],
                    lineHeight: foundationToken.font.size.body.md.lineHeight,
                },
            },
            body: {
                paddingTop: foundationToken.unit[20],
                paddingRight: foundationToken.unit[20],
                paddingBottom: foundationToken.unit[20],
                paddingLeft: foundationToken.unit[20],
                color: foundationToken.colors.gray[700],
            },
            footer: {
                paddingTop: foundationToken.unit[20],
                paddingRight: foundationToken.unit[20],
                paddingBottom: foundationToken.unit[20],
                paddingLeft: foundationToken.unit[20],
                gap: foundationToken.unit[12],
            },
        },
    }
}
