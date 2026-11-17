import { useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { confirm } from '@workspace/ui/components/ConfirmDialog'
import { toast } from '@workspace/ui/components/Sonner'
import { useCancelOrder } from '../../shared/hooks/useStoreMutations'
import { useMyOrder } from '../../shared/hooks/useStoreQueries'
import { useStoreSession } from '../../shared/hooks/useStoreSession'
import type { StoreOrderDetail } from '../../shared/types'

/** A customer may only cancel an order that is still pending and unpaid. */
export const canCancelOrder = (order: StoreOrderDetail): boolean =>
    order.status === 'PENDING' && order.paymentStatus === 'UNPAID'

export function useMyOrderDetailPage() {
    const { t } = useTranslation()
    const { orderId } = useParams({ from: '/store/account/orders/$orderId' })
    const { isLoggedIn } = useStoreSession()
    const query = useMyOrder(orderId, isLoggedIn)
    const cancelOrder = useCancelOrder()

    const handleCancel = () => {
        void confirm({
            title: t('store.orderDetail.cancelConfirmTitle'),
            description: t('store.orderDetail.cancelConfirmDescription'),
            variant: 'destructive',
            action: {
                label: t('store.orderDetail.cancelOrder'),
                onClick: () =>
                    cancelOrder.mutateAsync(orderId).then(() => {
                        toast.success({ title: t('store.orderDetail.cancelledToast') })
                    }),
            },
            cancel: { label: t('store.orderDetail.keepOrder'), onClick: () => undefined },
        })
    }

    return {
        t,
        isLoggedIn,
        query,
        order: query.data,
        isCancelling: cancelOrder.isPending,
        handleCancel,
    }
}
