import type { ReactNode } from 'react'
import type { ButtonProps } from '../Button/types'
import type { SkeletonVariant } from '../Skeleton/types'

type ModalButtonAction = Omit<ButtonProps, 'buttonGroupPosition'>

type BodySkeletonProps = {
    show?: boolean
    width?: string
    height?: string
}

export type ModalSkeletonProps = {
    show?: boolean
    variant?: SkeletonVariant
    bodySkeletonProps?: BodySkeletonProps
}

export type ModalProps = {
    isOpen: boolean
    isCustom?: boolean
    onClose: () => void
    title?: string
    subtitle?: string
    children: ReactNode
    primaryAction?: ModalButtonAction
    secondaryAction?: ModalButtonAction
    showCloseButton?: boolean
    showHeader?: boolean
    showFooter?: boolean
    closeOnBackdropClick?: boolean
    customHeader?: ReactNode
    customFooter?: ReactNode
    headerRightSlot?: ReactNode
    showDivider?: boolean
    minWidth?: string
    useDrawerOnMobile?: boolean
    skeleton?: ModalSkeletonProps
    /**
     * Element to focus when the modal opens. Defaults to the first
     * focusable element inside the dialog.
     */
    initialFocusRef?: React.RefObject<HTMLElement | null>
    maxWidth?: string
    maxHeight?: string
    minHeight?: string
}
