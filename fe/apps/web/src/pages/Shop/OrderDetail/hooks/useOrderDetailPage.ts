import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { confirm } from '@workspace/ui/components/ConfirmDialog'
import { useMenuLocalizedTitle, usePageSkeleton } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { useShopDetail } from '../../shared/hooks/useShopDetail'
import {
    useCancelOrder,
    useCompleteOrder,
    useConfirmOrder,
    useConfirmOrderPayment,
    useOrderDetail,
    useShipOrder,
} from '../../Order/hooks'
import { resolveOrderActions } from '../../Order/types'

/** Transitions that run after a plain confirmation (cancel asks for a reason in its own dialog). */
type SimpleTransition = 'confirm' | 'confirmPayment' | 'ship' | 'complete'

export const useOrderDetailPage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const { id, parentMenuCode, goBack } = useShopDetail(menuItem)
    const [isCancelOpen, setIsCancelOpen] = useState(false)

    const detailQuery = useOrderDetail(id)
    const order = detailQuery.data
    const { showFullSkeleton } = usePageSkeleton(detailQuery.isLoading, !!order)

    const confirmMutation = useConfirmOrder()
    const confirmPaymentMutation = useConfirmOrderPayment()
    const shipMutation = useShipOrder()
    const completeMutation = useCompleteOrder()
    const cancelMutation = useCancelOrder()

    const runners = useMemo<Record<SimpleTransition, () => Promise<void>>>(
        () => ({
            confirm: () => confirmMutation.mutateAsync(id),
            confirmPayment: () => confirmPaymentMutation.mutateAsync(id),
            ship: () => shipMutation.mutateAsync(id),
            complete: () => completeMutation.mutateAsync(id),
        }),
        [id, confirmMutation, confirmPaymentMutation, shipMutation, completeMutation],
    )

    const askTransition = useCallback(
        (transition: SimpleTransition) => {
            if (!order) return
            confirm({
                title: t(`shop.order.confirmDialog.${transition}.title`),
                description: t(`shop.order.confirmDialog.${transition}.description`, { code: order.code }),
                action: {
                    label: t('common.confirm'),
                    onClick: async () => {
                        await runners[transition]()
                    },
                },
            })
        },
        [order, runners, t],
    )

    const handleCancelSubmit = useCallback(
        async (reason: string) => {
            try {
                await cancelMutation.mutateAsync({ id, reason })
                setIsCancelOpen(false)
            } catch {
                // The global mutation handler already toasted the error; keep the dialog open for a retry.
            }
        },
        [id, cancelMutation],
    )

    const handleConfirm = useCallback(() => askTransition('confirm'), [askTransition])
    const handleConfirmPayment = useCallback(() => askTransition('confirmPayment'), [askTransition])
    const handleShip = useCallback(() => askTransition('ship'), [askTransition])
    const handleComplete = useCallback(() => askTransition('complete'), [askTransition])
    const handleCancel = useCallback(() => setIsCancelOpen(true), [])
    const handleCancelClose = useCallback(() => setIsCancelOpen(false), [])

    const isPending =
        confirmMutation.isPending ||
        confirmPaymentMutation.isPending ||
        shipMutation.isPending ||
        completeMutation.isPending

    return {
        t,
        title,
        order,
        parentMenuCode,
        actions: order ? resolveOrderActions(order) : null,
        isError: detailQuery.isError,
        showFullSkeleton,
        finalLoading: isPending,
        loadingMessage: t('common.processing'),
        handleConfirm,
        handleConfirmPayment,
        handleShip,
        handleComplete,
        handleCancel,
        goBack,
        cancelDialogProps: {
            isOpen: isCancelOpen,
            isPending: cancelMutation.isPending,
            onClose: handleCancelClose,
            onSubmit: handleCancelSubmit,
        },
    }
}
