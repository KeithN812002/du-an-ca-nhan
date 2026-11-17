import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { FormProvider } from 'react-hook-form'
import { buttonVariants } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { LoginRequired } from '../shared/components/LoginRequired'
import { StoreContainer } from '../shared/components/StoreContainer'
import { CheckoutForm } from './components/CheckoutForm'
import { OrderSummary } from './components/OrderSummary'
import { useCheckoutPage } from './hooks/useCheckoutPage'

const CheckoutPage = memo(() => {
    const { t, isLoggedIn, lines, hasCards, subtotal, form, submit, isSubmitting, isOrderPlaced } = useCheckoutPage()

    if (!isLoggedIn) {
        return (
            <StoreContainer>
                <LoginRequired />
            </StoreContainer>
        )
    }

    if (lines.length === 0 && !isOrderPlaced) {
        return (
            <StoreContainer>
                <EmptyState
                    kind="no-records"
                    className="min-h-[320px]"
                    title={t('store.cart.emptyTitle')}
                    action={
                        <Link to="/store/cards" className={buttonVariants({ size: 'lg' })}>
                            {t('store.cart.continueShopping')}
                        </Link>
                    }
                />
            </StoreContainer>
        )
    }

    return (
        <StoreContainer className="space-y-4">
            <h1 className="text-2xl font-bold tracking-tight">{t('store.checkout.title')}</h1>
            <FormProvider {...form}>
                <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_22rem]">
                    <CheckoutForm hasCards={hasCards} />
                    <OrderSummary lines={lines} subtotal={subtotal} hasCards={hasCards} isSubmitting={isSubmitting} />
                </form>
            </FormProvider>
        </StoreContainer>
    )
})

CheckoutPage.displayName = 'CheckoutPage'
export default CheckoutPage
