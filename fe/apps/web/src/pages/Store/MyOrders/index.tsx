import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Button, buttonVariants } from '@workspace/ui/components/Button'
import { Checkbox, CheckboxGroup } from '@workspace/ui/components/Checkbox'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { Pagination } from '@workspace/ui/components/Pagination'
import { LoginRequired } from '../shared/components/LoginRequired'
import { OrderStatusBadge, PaymentStatusBadge } from '../shared/components/OrderStatusBadge'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { ORDER_STATUSES } from '../shared/constants'
import type { OrderStatus } from '../shared/types'
import { formatDateTime, formatVnd } from '../shared/utils/format'
import { useMyOrdersPage } from './hooks/useMyOrdersPage'

const MyOrdersPage = memo(() => {
    const { t, isLoggedIn, search, orders, hasActiveFilter, setStatus, setPage } = useMyOrdersPage()

    if (!isLoggedIn) {
        return (
            <StoreContainer>
                <LoginRequired />
            </StoreContainer>
        )
    }

    const items = orders.data?.items ?? []

    return (
        <StoreContainer className="space-y-4">
            <h1 className="text-2xl font-bold tracking-tight">{t('store.orders.title')}</h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border bg-background-secondary p-4">
                <span className="text-sm font-semibold">{t('store.orders.filterStatus')}</span>
                <CheckboxGroup
                    aria-label={t('store.orders.filterStatus')}
                    className="flex flex-row flex-wrap items-center gap-x-5"
                    value={search.status ?? []}
                    onChange={next => setStatus(next.length > 0 ? (next as OrderStatus[]) : undefined)}
                >
                    {ORDER_STATUSES.map(status => (
                        <Checkbox key={status} value={status}>
                            {t(`store.orderStatus.${status}`)}
                        </Checkbox>
                    ))}
                </CheckboxGroup>
            </div>

            <QueryBoundary isLoading={orders.isLoading} isError={orders.isError} onRetry={() => void orders.refetch()}>
                {items.length === 0 ? (
                    <EmptyState
                        kind={hasActiveFilter ? 'no-match' : 'no-records'}
                        className="min-h-[280px]"
                        title={hasActiveFilter ? undefined : t('store.orders.empty')}
                        action={
                            hasActiveFilter ? (
                                <Button variant="outline" onPress={() => setStatus(undefined)}>
                                    {t('store.filters.reset')}
                                </Button>
                            ) : (
                                <Link to="/store/cards" className={buttonVariants({ size: 'lg' })}>
                                    {t('store.cart.continueShopping')}
                                </Link>
                            )
                        }
                    />
                ) : (
                    <ul className="divide-y rounded-xl border bg-background-secondary">
                        {items.map(order => (
                            <li key={order.id}>
                                <Link
                                    to="/store/account/orders/$orderId"
                                    params={{ orderId: order.id }}
                                    className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 transition-colors hover:bg-muted/50"
                                >
                                    <div className="min-w-[8rem] flex-1">
                                        <p className="font-semibold">{order.code}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDateTime(order.createdDate)}
                                        </p>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {t('store.orders.itemCount', { count: order.itemCount })}
                                    </p>
                                    <p className="min-w-[7rem] text-right font-bold text-primary-foreground">
                                        {formatVnd(order.total)}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <OrderStatusBadge status={order.status} />
                                        <PaymentStatusBadge status={order.paymentStatus} />
                                    </div>
                                    <ChevronRight className="size-4 text-muted-foreground" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </QueryBoundary>

            {orders.data && orders.data.totalPages > 1 && (
                <Pagination
                    value={search.page ?? 1}
                    pageCount={orders.data.totalPages}
                    onChange={setPage}
                    isDisabled={orders.isFetching}
                />
            )}
        </StoreContainer>
    )
})

MyOrdersPage.displayName = 'MyOrdersPage'
export default MyOrdersPage
