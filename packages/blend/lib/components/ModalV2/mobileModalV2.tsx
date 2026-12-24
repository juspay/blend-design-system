import React, { forwardRef } from 'react'
import Block from '../Primitives/Block/Block'
import { ButtonV2, ButtonV2SubType, ButtonV2Type } from '../ButtonV2'
import type { ModalV2Props } from './modalV2.types'
import { type SkeletonVariant } from '../Skeleton'
import { useResponsiveTokens } from '../../hooks/useResponsiveTokens'
import type { ModalV2TokensType } from './modalV2.tokens.types'
import ModalV2Skeleton from './ModalV2Skeleton'
import {
    DrawerV2,
    DrawerV2Body,
    DrawerV2Close,
    DrawerV2Content,
    DrawerV2Description,
    DrawerV2Footer,
    DrawerV2Header,
    DrawerV2Overlay,
    DrawerV2Portal,
    DrawerV2Title,
} from '../DrawerV2'
import { getSlideDistanceStyle } from '../DrawerV2/utils'
import { XIcon } from '@phosphor-icons/react'
import { useMessages } from '../../i18n/useMessages'
import { OVERLAY_MESSAGES } from '../../i18n/catalog/overlay.messages'
type MobileModalV2Props = ModalV2Props

/**
 * Shared by the backdrop and the sheet, which DOM order stacks. Below Blend's
 * menus and popovers (101) so that they open above the sheet, and level with the
 * V1 Drawer panel (100) so that a sheet opened from one is not hidden by it.
 */
const SHEET_Z_INDEX = 100

const formatLineHeight = (value: string | number | undefined) =>
    typeof value === 'number' ? `${value}px` : value

const visuallyHiddenStyle: React.CSSProperties = {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
}

const MobileModalV2 = forwardRef<HTMLDivElement, MobileModalV2Props>(
    (
        {
            isOpen,
            onClose,
            title,
            subtitle,
            children,
            primaryAction,
            secondaryAction,
            showCloseButton = true,
            showHeader = true,
            showFooter = true,
            closeOnBackdropClick = true,
            customHeader,
            customFooter,
            headerSlot,
            skeleton,
            showDivider = true,
            ...props
        },
        ref
    ) => {
        const { m } = useMessages(OVERLAY_MESSAGES)
        const modalTokens = useResponsiveTokens<ModalV2TokensType>('MODALV2')

        const shouldShowSkeleton = skeleton?.show
        const skeletonVariant: SkeletonVariant =
            (skeleton?.variant as SkeletonVariant) || 'pulse'

        const bodySkeletonWidth = skeleton?.bodySkeletonProps?.width || '100%'
        const bodySkeletonHeight = skeleton?.bodySkeletonProps?.height || 200
        const headerPaddingStyle = {
            paddingTop: modalTokens.header.paddingTop,
            paddingRight: modalTokens.header.paddingRight,
            paddingBottom: modalTokens.header.paddingBottom,
            paddingLeft: modalTokens.header.paddingLeft,
        }
        const bodyPaddingStyle = {
            paddingTop: modalTokens.body.paddingTop,
            paddingRight: modalTokens.body.paddingRight,
            paddingBottom: modalTokens.body.paddingBottom,
            paddingLeft: modalTokens.body.paddingLeft,
        }
        const footerPaddingStyle = {
            paddingTop: modalTokens.footer.paddingTop,
            paddingRight: modalTokens.footer.paddingRight,
            paddingBottom: modalTokens.footer.paddingBottom,
            paddingLeft: modalTokens.footer.paddingLeft,
        }
        // Inline, not utility classes: the library ships no Tailwind, so classes
        // here only worked in apps that happened to generate them (#1888).
        const contentStyle: React.CSSProperties = {
            ...getSlideDistanceStyle(modalTokens.overlay.offset),
            position: 'fixed',
            zIndex: SHEET_Z_INDEX,
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
            maxHeight: '85vh',
            overflow: 'hidden',
            outline: 'none',
            left: modalTokens.overlay.offset,
            right: modalTokens.overlay.offset,
            bottom: modalTokens.overlay.offset,
            backgroundColor: modalTokens.backgroundColor,
            boxShadow: modalTokens.boxShadow,
            borderRadius: modalTokens.borderRadius,
            border: `1px solid ${modalTokens.divider.borderColor}`,
            height: 'auto',
        }
        // Spelled out because the browser's own <hr> margins collapse it to a dot
        // inside a flex column.
        const dividerStyle: React.CSSProperties = {
            width: '100%',
            height: 0,
            margin: 0,
            flexShrink: 0,
            borderWidth: '1px 0 0',
            borderStyle: 'solid',
            borderColor: modalTokens.divider.borderColor,
        }
        const shouldShowBodySkeleton = Boolean(
            shouldShowSkeleton && skeleton?.bodySkeletonProps?.show
        )
        const hasFooterContent = Boolean(
            customFooter ||
            primaryAction ||
            secondaryAction ||
            shouldShowSkeleton
        )
        const {
            'aria-label': ariaLabel,
            'aria-labelledby': ariaLabelledBy,
            'aria-describedby': ariaDescribedBy,
            ...contentProps
        } = props
        const shouldUseGeneratedTitle = Boolean(
            showHeader && !customHeader && title
        )
        const effectiveAriaLabel =
            ariaLabel ??
            (ariaLabelledBy || shouldUseGeneratedTitle
                ? undefined
                : title || m('modal.a11y.dialog'))
        const hiddenTitle = ariaLabel || title || m('modal.a11y.dialog')

        return (
            <DrawerV2
                open={isOpen}
                onOpenChange={(open) => {
                    if (!open) onClose()
                }}
                direction="bottom"
                modal={true}
                dismissible={closeOnBackdropClick}
            >
                <DrawerV2Portal>
                    <DrawerV2Overlay
                        style={{
                            position: 'fixed',
                            inset: 0,
                            zIndex: SHEET_Z_INDEX,
                            backgroundColor:
                                modalTokens.overlay.backgroundColor,
                            backdropFilter: modalTokens.overlay.backdropFilter,
                            WebkitBackdropFilter:
                                modalTokens.overlay.backdropFilter,
                        }}
                    />
                    <DrawerV2Content
                        {...contentProps}
                        ref={ref}
                        style={contentStyle}
                        aria-label={effectiveAriaLabel}
                        aria-labelledby={ariaLabelledBy}
                        aria-describedby={ariaDescribedBy}
                    >
                        {!shouldUseGeneratedTitle && (
                            <DrawerV2Title style={visuallyHiddenStyle}>
                                {hiddenTitle}
                            </DrawerV2Title>
                        )}
                        <Block
                            alignSelf="center"
                            flexShrink={0}
                            width="48px"
                            height="4px"
                            borderRadius="999px"
                            backgroundColor={modalTokens.divider.borderColor}
                            marginTop="8px"
                            marginBottom="4px"
                            aria-hidden="true"
                        />
                        {/* Header */}
                        {showHeader &&
                            (customHeader ??
                                (!shouldShowSkeleton ? (
                                    <DrawerV2Header style={headerPaddingStyle}>
                                        <Block
                                            display="flex"
                                            justifyContent="space-between"
                                            alignItems="center"
                                        >
                                            <Block
                                                display="flex"
                                                flexDirection="column"
                                                gap={
                                                    modalTokens.header.slot.gap
                                                }
                                            >
                                                {(title || headerSlot) && (
                                                    <DrawerV2Title
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Block
                                                            display="flex"
                                                            flexDirection="row"
                                                            gap={
                                                                modalTokens
                                                                    .header.slot
                                                                    .gap
                                                            }
                                                            color={
                                                                modalTokens
                                                                    .header.text
                                                                    .title.color
                                                            }
                                                            fontWeight={
                                                                modalTokens
                                                                    .header.text
                                                                    .title
                                                                    .fontWeight
                                                            }
                                                            fontSize={
                                                                modalTokens
                                                                    .header.text
                                                                    .title
                                                                    .fontSize
                                                            }
                                                            lineHeight={formatLineHeight(
                                                                modalTokens
                                                                    .header.text
                                                                    .title
                                                                    .lineHeight
                                                            )}
                                                        >
                                                            {title}
                                                            {headerSlot}
                                                        </Block>
                                                    </DrawerV2Title>
                                                )}
                                                {subtitle && (
                                                    <DrawerV2Description
                                                        style={{
                                                            margin: 0,
                                                            color: modalTokens
                                                                .header.text
                                                                .subtitle.color,
                                                            fontWeight:
                                                                modalTokens
                                                                    .header.text
                                                                    .subtitle
                                                                    .fontWeight,
                                                            fontSize:
                                                                modalTokens
                                                                    .header.text
                                                                    .subtitle
                                                                    .fontSize,
                                                            lineHeight:
                                                                formatLineHeight(
                                                                    modalTokens
                                                                        .header
                                                                        .text
                                                                        .subtitle
                                                                        .lineHeight
                                                                ),
                                                        }}
                                                    >
                                                        {subtitle}
                                                    </DrawerV2Description>
                                                )}
                                            </Block>
                                            {showCloseButton && (
                                                <DrawerV2Close asChild>
                                                    <ButtonV2
                                                        subType={
                                                            ButtonV2SubType.INLINE
                                                        }
                                                        buttonType={
                                                            ButtonV2Type.SECONDARY
                                                        }
                                                        leftSlot={{
                                                            slot: (
                                                                <XIcon
                                                                    size={
                                                                        modalTokens
                                                                            .closeButton
                                                                            .width
                                                                    }
                                                                    color={
                                                                        modalTokens
                                                                            .closeButton
                                                                            .color
                                                                    }
                                                                    aria-hidden="true"
                                                                />
                                                            ),
                                                            maxHeight:
                                                                modalTokens
                                                                    .closeButton
                                                                    .height,
                                                        }}
                                                        aria-label={m(
                                                            'modal.a11y.close'
                                                        )}
                                                    />
                                                </DrawerV2Close>
                                            )}
                                        </Block>
                                    </DrawerV2Header>
                                ) : (
                                    <ModalV2Skeleton
                                        modalTokens={modalTokens}
                                        headerSkeleton={{
                                            show: shouldShowSkeleton || false,
                                            showCloseButton:
                                                showCloseButton || false,
                                            showDivider: showDivider,
                                        }}
                                        skeletonVariant={skeletonVariant}
                                    />
                                )))}
                        {showHeader && showDivider && !shouldShowSkeleton && (
                            <hr style={dividerStyle} />
                        )}
                        {/* Body */}
                        {!shouldShowBodySkeleton ? (
                            <DrawerV2Body
                                style={{
                                    ...bodyPaddingStyle,
                                    borderRadius:
                                        !showFooter || !hasFooterContent
                                            ? `0 0 ${modalTokens.borderRadius} ${modalTokens.borderRadius}`
                                            : undefined,
                                    flex: '1 1 auto',
                                    minHeight: 0,
                                    overflowY: 'auto',
                                }}
                            >
                                {children}
                            </DrawerV2Body>
                        ) : (
                            <Block
                                style={{
                                    ...bodyPaddingStyle,
                                    borderRadius:
                                        !showFooter || !hasFooterContent
                                            ? `0 0 ${modalTokens.borderRadius} ${modalTokens.borderRadius}`
                                            : undefined,
                                }}
                            >
                                <ModalV2Skeleton
                                    modalTokens={modalTokens}
                                    bodySkeleton={{
                                        show: true,
                                        width: bodySkeletonWidth,
                                        height: bodySkeletonHeight,
                                    }}
                                    skeletonVariant={skeletonVariant}
                                />
                            </Block>
                        )}
                        {showFooter &&
                            hasFooterContent &&
                            showDivider &&
                            !shouldShowSkeleton && <hr style={dividerStyle} />}
                        {/* Footer */}
                        {showFooter && hasFooterContent && (
                            <DrawerV2Footer>
                                {customFooter ??
                                    (!shouldShowSkeleton ? (
                                        <Block
                                            display="flex"
                                            gap={modalTokens.footer.gap}
                                            justifyContent="flex-end"
                                            style={footerPaddingStyle}
                                        >
                                            {secondaryAction && (
                                                <ButtonV2
                                                    {...secondaryAction}
                                                    buttonType={
                                                        secondaryAction.buttonType ||
                                                        ButtonV2Type.SECONDARY
                                                    }
                                                />
                                            )}
                                            {primaryAction && (
                                                <ButtonV2
                                                    {...primaryAction}
                                                    buttonType={
                                                        primaryAction.buttonType ||
                                                        ButtonV2Type.PRIMARY
                                                    }
                                                />
                                            )}
                                        </Block>
                                    ) : (
                                        <ModalV2Skeleton
                                            modalTokens={modalTokens}
                                            footerSkeleton={{
                                                show:
                                                    shouldShowSkeleton || false,
                                                showDivider: showDivider,
                                            }}
                                            skeletonVariant={skeletonVariant}
                                        />
                                    ))}
                            </DrawerV2Footer>
                        )}
                    </DrawerV2Content>
                </DrawerV2Portal>
            </DrawerV2>
        )
    }
)

MobileModalV2.displayName = 'MobileModalV2'

export default MobileModalV2
