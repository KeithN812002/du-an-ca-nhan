import { memo } from 'react'
import { Badge } from '@workspace/ui/components/Badge'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { LoadingOverlay } from '@workspace/ui/components/LoadingOverlay'
import { PageActionBar } from '@workspace/ui/components/PageActionBar'
import { PageContainer } from '@workspace/ui/components/PageContainer'
import { PageScrollArea } from '@workspace/ui/components/PageScrollArea'
import { ActionButton } from '@/components/Common/ActionButton'
import type { MenuItem } from '@/types/menu.types'
import { ShopBadge } from '../shared/components/ShopBadge'
import { OrderCancelDialog } from './components/OrderCancelDialog'
import { OrderHistoryTimeline } from './components/OrderHistoryTimeline'
import { OrderInfoCards } from './components/OrderInfoCards'
import { OrderItemsTable } from './components/OrderItemsTable'
import { useOrderDetailPage } from './hooks/useOrderDetailPage'

interface OrderDetailPageProps {
    menuItem: MenuItem
}

const OrderDetailPage = memo(({ menuItem }: OrderDetailPageProps) => {
    const {
        t,
        title,
        order,
        parentMenuCode,
        actions,
        isError,
        showFullSkeleton,
        finalLoading,
        loadingMessage,
        handleConfirm,
        handleConfirmPayment,
        handleShip,
        handleComplete,
        handleCancel,
        goBack,
        cancelDialogProps,
    } = useOrderDetailPage(menuItem)

    // The transition FUNCTIONs hang under the order MENU, not under this detail PAGE.
    const menuCode = parentMenuCode

    return (
        <LoadingOverlay
            isLoading={finalLoading}
            isFullScreen={finalLoading}
            text={loadingMessage}
            className="flex flex-col h-full"
        >
            <PageContainer
                title={title}
                isLoading={showFullSkeleton}
                loadingType="panel"
                className="flex-1 flex flex-col"
                meta={
                    order && (
                        <>
                            <Badge variant="outline">{order.code}</Badge>
                            <ShopBadge enumName="orderStatus" value={order.status} />
                            <ShopBadge enumName="paymentStatus" value={order.paymentStatus} />
                            <ShopBadge enumName="paymentMethod" value={order.paymentMethod} />
                        </>
                    )
                }
            >
                {isError ? (
                    <EmptyState kind="error" action={<ActionButton actionType="back" onPress={goBack} />} />
                ) : (
                    <>
                        {order && (
                            <PageScrollArea className="space-y-4">
                                <OrderInfoCards order={order} />
                                <OrderItemsTable items={order.items} />
                                <OrderHistoryTimeline histories={order.histories} />
                            </PageScrollArea>
                        )}

                        <PageActionBar>
                            {actions?.confirm && (
                                <ActionButton
                                    actionType="confirm"
                                    actionCode="confirm"
                                    menuCode={menuCode}
                                    onPress={handleConfirm}
                                />
                            )}
                            {actions?.confirmPayment && (
                                <ActionButton
                                    actionType="approve"
                                    actionCode="confirmPayment"
                                    menuCode={menuCode}
                                    label={t('shop.order.actions.confirmPayment')}
                                    onPress={handleConfirmPayment}
                                />
                            )}
                            {actions?.ship && (
                                <ActionButton
                                    actionType="send"
                                    actionCode="ship"
                                    menuCode={menuCode}
                                    label={t('shop.order.actions.ship')}
                                    onPress={handleShip}
                                />
                            )}
                            {actions?.complete && (
                                <ActionButton
                                    actionType="complete"
                                    actionCode="complete"
                                    menuCode={menuCode}
                                    label={t('shop.order.actions.complete')}
                                    onPress={handleComplete}
                                />
                            )}
                            {actions?.cancel && (
                                <ActionButton
                                    actionType="reject"
                                    actionCode="cancel"
                                    menuCode={menuCode}
                                    label={t('shop.order.actions.cancel')}
                                    onPress={handleCancel}
                                />
                            )}
                            <ActionButton actionType="back" onPress={goBack} />
                        </PageActionBar>

                        <OrderCancelDialog {...cancelDialogProps} />
                    </>
                )}
            </PageContainer>
        </LoadingOverlay>
    )
})

OrderDetailPage.displayName = 'OrderDetailPage'
export default OrderDetailPage
