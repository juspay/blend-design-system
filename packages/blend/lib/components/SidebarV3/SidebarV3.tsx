import { forwardRef, useMemo } from 'react'
import { Search } from 'lucide-react'
import Block from '../Primitives/Block/Block'
import Text from '../Text/Text'
import TextInputV2 from '../InputsV2/TextInputV2/TextInputV2'
import { useMessages } from '../../i18n/useMessages'
import { NAVIGATION_MESSAGES } from '../../i18n/catalog/navigation.messages'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import { SidebarV2Core } from '../SidebarV2/SidebarV2'
import type { DirectoryTokenType } from '../Directory/directory.tokens.types'
import { getSidebarV3DirectoryTokens } from './sidebarV3.directory'
import type { SidebarV3Props } from './types'
import type { SidebarV3TokensType } from './sidebarV3.tokens.types'
import {
    DirectoryColorMode,
    DirectoryConnectorMode,
    type DirectoryAppearance,
} from '../Directory/types'

const SidebarV3 = forwardRef<HTMLDivElement, SidebarV3Props>(
    (
        {
            topStrip,
            topStripLabel,
            search,
            sidebarSearch,
            height = '100dvh',
            ...sidebarProps
        },
        ref
    ) => {
        const { m } = useMessages(NAVIGATION_MESSAGES)
        const tokens = useResponsiveTokens<SidebarV3TokensType>('SIDEBARV3')
        const directory = useResponsiveTokens<DirectoryTokenType>('DIRECTORY')
        const directoryTokens = useMemo(
            () => getSidebarV3DirectoryTokens(directory, tokens),
            [directory, tokens]
        )
        const directoryAppearance = useMemo<DirectoryAppearance>(
            () => ({
                emphasizeSelectedAncestors: true,
                iconColorMode: DirectoryColorMode.STATE,
                chevronColorMode: DirectoryColorMode.STATE,
                connectorMode: DirectoryConnectorMode.STRAIGHT,
                collapseIconMotion: {
                    duration: String(tokens.navigation.feedbackDuration),
                    easing: String(tokens.navigation.feedbackEasing),
                },
            }),
            [
                tokens.navigation.feedbackDuration,
                tokens.navigation.feedbackEasing,
            ]
        )

        let searchContent = sidebarSearch
        if (!searchContent && search) {
            const { shortcut, inputRef, ...inputProps } = search
            searchContent = (
                <TextInputV2
                    ref={inputRef}
                    placeholder={m('sidebar.placeholder.quick-search')}
                    aria-label={m('sidebar.a11y.search-navigation')}
                    {...inputProps}
                    leftSlot={{ slot: <Search size={14} aria-hidden="true" /> }}
                    rightSlot={
                        shortcut
                            ? {
                                  slot: (
                                      <Text
                                          as="span"
                                          variant="body.xs"
                                          color={tokens.search.shortcutColor}
                                          aria-hidden="true"
                                      >
                                          {shortcut}
                                      </Text>
                                  ),
                              }
                            : undefined
                    }
                />
            )
        }

        return (
            <Block
                ref={ref}
                data-sidebar-v3
                width="100%"
                height={height}
                display="flex"
                flexDirection="column"
                position="relative"
                overflow="hidden"
                backgroundColor={tokens.frame.stripBackgroundColor}
                color={tokens.frame.stripColor}
            >
                <Block
                    as="header"
                    data-sidebar-v3-strip
                    aria-label={topStripLabel}
                    height={tokens.frame.stripHeight}
                    flexShrink={0}
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    paddingX={tokens.frame.stripPaddingInline}
                >
                    {topStrip}
                </Block>
                <Block
                    data-sidebar-v3-surface
                    flexGrow={1}
                    minHeight={0}
                    overflow="hidden"
                    borderRadius={`${tokens.frame.surfaceRadius} ${tokens.frame.surfaceRadius} 0 0`}
                    backgroundColor={tokens.frame.surfaceBackgroundColor}
                    color={tokens.frame.surfaceColor}
                >
                    <SidebarV2Core
                        {...sidebarProps}
                        height="100%"
                        resolvedTokens={tokens}
                        directoryTokens={directoryTokens}
                        directoryAppearance={directoryAppearance}
                        mountSearchInCollapsedRail={false}
                        sidebarSearch={
                            searchContent ? (
                                <Block padding={tokens.search.padding}>
                                    {searchContent}
                                </Block>
                            ) : undefined
                        }
                        searchTransition={`grid-template-rows ${tokens.navigation.feedbackDuration} ${tokens.navigation.feedbackEasing}, opacity ${tokens.navigation.motionDuration} ${tokens.navigation.feedbackEasing}`}
                        disclosureMotion={{
                            duration: String(tokens.navigation.motionDuration),
                            fadeDuration: String(
                                tokens.navigation.motionDuration
                            ),
                            easing: String(tokens.navigation.feedbackEasing),
                        }}
                    />
                </Block>
            </Block>
        )
    }
)

SidebarV3.displayName = 'SidebarV3'

export default SidebarV3
