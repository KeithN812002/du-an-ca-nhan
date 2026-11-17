import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { ShoppingBag } from 'lucide-react'
import { Button, buttonVariants } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { StoreContainer } from '../shared/components/StoreContainer'
import { formatVnd } from '../shared/utils/format'
import { CartLineRow } from './components/CartLineRow'
import { useCartPage } from './hooks/useCartPage'

const CartPage = memo(() => {
    const { t, lines, itemCount, subtotal, setQuantity, removeLine, checkout } = useCartPage()

    if (lines.length === 0) {
        return (
            <StoreContainer>
                <EmptyState
                    kind="no-records"
                    icon={ShoppingBag}
                    className="min-h-[360px]"
                    title={t('store.cart.emptyTitle')}
                    description={t('store.cart.emptyDescription')}
                    action={
                        <>
                            <Link to="/store/cards" className={buttonVariants({ size: 'lg' })}>
                                {t('store.nav.cards')}
                            </Link>
                            <Link to="/store/courses" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
                                {t('store.nav.courses')}
                            </Link>
                        </>
                    }
                />
            </StoreContainer>
        )
    }

    return (
        <StoreContainer className="space-y-4">
            <h1 className="text-2xl font-bold tracking-tight">{t('store.cart.title')}</h1>

            <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
                <ul className="divide-y rounded-xl border bg-background-secondary px-4">
                    {lines.map(line => (
                        <CartLineRow
                            key={line.itemType === 'CARD' ? line.skuId : line.courseId}
                            line={line}
                            onQuantityChange={setQuantity}
                            onRemove={removeLine}
                        />
                    ))}
                </ul>

                <aside className="h-fit space-y-4 rounded-xl border bg-background-secondary p-4 lg:sticky lg:top-24">
                    <h2 className="font-semibold">{t('store.cart.summary')}</h2>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">{t('store.cart.items')}</dt>
                            <dd className="font-semibold">{itemCount}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">{t('store.cart.subtotal')}</dt>
                            <dd className="font-semibold">{formatVnd(subtotal)}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">{t('store.cart.shipping')}</dt>
                            <dd className="text-right text-xs text-muted-foreground">
                                {t('store.cart.shippingAtCheckout')}
                            </dd>
                        </div>
                    </dl>
                    <Button size="xl" className="w-full" onPress={checkout}>
                        {t('store.cart.checkout')}
                    </Button>
                    <Link
                        to="/store/cards"
                        className={buttonVariants({ variant: 'link', className: 'w-full justify-center' })}
                    >
                        {t('store.cart.continueShopping')}
                    </Link>
                </aside>
            </div>
        </StoreContainer>
    )
})

CartPage.displayName = 'CartPage'
export default CartPage
