import { Theme, useTheme } from '@juspay/blend-design-system'

/** Page colours for `Block` and `Text`, from the active brand and theme. */
export const usePalette = () => {
    const { foundationTokens, theme } = useTheme()
    const { gray, red } = foundationTokens.colors
    return theme === Theme.DARK
        ? {
              text: gray[50],
              muted: gray[400],
              canvas: gray[950],
              page: gray[900],
              outline: gray[700],
              danger: red[400],
          }
        : {
              text: gray[900],
              muted: gray[600],
              canvas: gray[0],
              page: gray[25],
              outline: gray[200],
              danger: red[600],
          }
}
