import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ImageOff, XCircle } from 'lucide-react'
import { Badge } from '@workspace/ui/components/Badge'
import { Button, buttonVariants } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { LoginRequired } from '../shared/components/LoginRequired'
import { OrderStatusBadge, PaymentStatusBadge } from '../shared/components/OrderStatusBadge'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { formatDateTime, formatVnd } from '../shared/utils/format'
import { BankTransferCard } from './components/BankTransferCard'
import { OrderTimeline } from './components/OrderTimeline'
import { canCancelOrder, useMyOrderDetailPage } from './hooks/useMyOrderDetailPage'

const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="py-3 first:pt-0 last:pb-0">
        <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 whitespace-pre-line break-words text-sm font-medium">{children}</dd>
    </div>
)

const MyOrderDetailPage = memo(() => {
    const { t, isLoggedIn, query, order, isCancelling, handleCancel } = useMyOrderDetailPage()

    if (!isLoggedIn) {
        return (
            <StoreContainer>
                <LoginRequired />
            </StoreContainer>
        )
    }

    return (
        <StoreContainer className="space-y-4">
            <Link to="/store/account/orders" className={buttonVariants({ variant: 'ghost' })}>
                <ArrowLeft />
                {t('store.orderDetail.backToOrders')}
            </Link>

            <QueryBoundary isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()}>
                {!order ? (
                    <EmptyState kind="no-records" className="min-h-[280px]" title={t('store.orderDetail.notFound')} />
                ) : (
                    <>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-2">
                                <h1 className="text-2xl font-bold tracking-tight">
                                    {t('store.orderDetail.title', { code: order.code })}
                                </h1>
                                <div className="flex flex-wrap items-center gap-2">
                                    <OrderStatusBadge status={order.status} />
                                    <PaymentStatusBadge status={order.paymentStatus} />
                                    <Badge variant="outline">{t(`store.paymentMethod.${order.paymentMethod}`)}</Badge>
                                    <span className="text-xs text-muted-foreground">
                                        {formatDateTime(order.createdDate)}
                                    </span>
                                </div>
                            </div>
                            {canCancelOrder(order) && (
                                <Button variant="outlineDestructive" isDisabled={isCancelling} onPress={handleCancel}>
                                    <XCircle />
                                    {t('store.orderDetail.cancelOrder')}
                                </Button>
                            )}
                        </div>

                        {order.status === 'CANCELLED' && order.cancelReason && (
                            <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                                {t('store.orderDetail.cancelReason', { reason: order.cancelReason })}
                            </p>
                        )}

                        {order.bankTransfer && <BankTransferCard bankTransfer={order.bankTransfer} />}

                        <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
                            <section className="rounded-xl border bg-background-secondary">
                                <h2 className="border-b px-4 py-3 font-semibold">{t('store.orderDetail.items')}</h2>
                                <ul className="divide-y px-4">
                                    {order.items.map(item => (
                                        <li key={item.id} className="flex gap-3 py-3 text-sm">
                                            <div className="size-14 shrink-0 overflow-hidden rounded-md border bg-muted">
                                                {item.imageUrl ? (
                                                    <img
                                                        src={item.imageUrl}
                                                        alt={item.itemName}
                                                        className="size-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex size-full items-center justify-center text-muted-foreground/50">
                                                        <ImageOff className="size-5" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="line-clamp-2 font-medium">{item.itemName}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {[t(`store.itemType.${item.itemType}`), item.itemDetail]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                    {' · '}
                                                    {formatVnd(item.unitPrice)} × {item.quantity}
                                                </p>
                                            </div>
                                            <span className="shrink-0 font-semibold">{formatVnd(item.lineTotal)}</span>
                                        </li>
                                    ))}
                                </ul>
                                <dl className="space-y-2 border-t px-4 py-3 text-sm">
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">{t('store.cart.subtotal')}</dt>
                                        <dd>{formatVnd(order.subtotal)}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">{t('store.cart.shipping')}</dt>
                                        <dd>{formatVnd(order.shippingFee)}</dd>
                                    </div>
                                    <div className="flex justify-between border-t pt-2 text-base">
                                        <dt className="font-semibold">{t('store.orderDetail.total')}</dt>
                                        <dd className="font-extrabold text-primary-foreground">
                                            {formatVnd(order.total)}
                                        </dd>
                                    </div>
                                </dl>
                            </section>

                            <section className="h-fit rounded-xl border bg-background-secondary">
                                <h2 className="border-b px-4 py-3 font-semibold">{t('store.orderDetail.receiver')}</h2>
                                <dl className="divide-y px-4 py-3">
                                    <InfoRow label={t('store.checkout.receiverName')}>{order.receiverName}</InfoRow>
                                    <InfoRow label={t('store.checkout.phone')}>{order.phone}</InfoRow>
                                    <InfoRow label={t('store.checkout.email')}>{order.email}</InfoRow>
                                    {order.shippingAddress && (
                                        <InfoRow label={t('store.checkout.shippingAddress')}>
                                            {order.shippingAddress}
                                        </InfoRow>
                                    )}
                                    {order.note && <InfoRow label={t('store.checkout.note')}>{order.note}</InfoRow>}
                                    {order.paidAt && (
                                        <InfoRow label={t('store.orderDetail.paidAt')}>
                                            {formatDateTime(order.paidAt)}
                                        </InfoRow>
                                    )}
                                </dl>
                            </section>
                        </div>

                        {order.histories.length > 0 && (
                            <section className="space-y-3 rounded-xl border bg-background-secondary p-4">
                                <h2 className="font-semibold">{t('store.orderDetail.history')}</h2>
                                <OrderTimeline histories={order.histories} />
                            </section>
                        )}

                        {order.items.some(item => item.itemType === 'COURSE') && order.paymentStatus === 'PAID' && (
                            <Link to="/store/account/courses" className={buttonVariants({ size: 'lg' })}>
                                {t('store.orderDetail.goToMyCourses')}
                            </Link>
                        )}
                    </>
                )}
            </QueryBoundary>
        </StoreContainer>
    )
})

MyOrderDetailPage.displayName = 'MyOrderDetailPage'
export default MyOrderDetailPage
