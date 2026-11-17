import { memo } from 'react'
import { ImageOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { cartLineKey, type CartLine } from '../../shared/stores/useCartStore'
import { formatVnd } from '../../shared/utils/format'

interface OrderSummaryProps {
    lines: CartLine[]
    subtotal: number
    hasCards: boolean
    isSubmitting: boolean
}

/** Order preview. The shipping fee and final total are decided by the server on placing the order. */
export const OrderSummary = memo(({ lines, subtotal, hasCards, isSubmitting }: OrderSummaryProps) => {
    const { t } = useTranslation()

    return (
        <aside className="h-fit space-y-4 rounded-xl border bg-background-secondary p-4 lg:sticky lg:top-24">
            <h2 className="font-semibold">{t('store.checkout.summary')}</h2>
            <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
                {lines.map(line => (
                    <li key={cartLineKey(line)} className="flex gap-3 text-sm">
                        <div className="size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                            {line.imageUrl ? (
                                <img src={line.imageUrl} alt={line.name} className="size-full object-cover" />
                            ) : (
                                <div className="flex size-full items-center justify-center text-muted-foreground/50">
                                    <ImageOff className="size-4" />
                                </div>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 font-medium">{line.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {line.itemType === 'CARD' ? `${line.detail} · ` : ''}×{line.quantity}
                            </p>
                        </div>
                        <span className="shrink-0 font-medium">{formatVnd(line.unitPrice * line.quantity)}</span>
                    </li>
                ))}
            </ul>

            <dl className="space-y-2 border-t pt-3 text-sm">
                <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{t('store.cart.subtotal')}</dt>
                    <dd className="font-semibold">{formatVnd(subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{t('store.cart.shipping')}</dt>
                    <dd className="text-right text-xs text-muted-foreground">
                        {hasCards ? t('store.cart.shippingAtCheckout') : t('store.checkout.shippingFree')}
                    </dd>
                </div>
                <div className="flex justify-between gap-4 border-t pt-2 text-base">
                    <dt className="font-semibold">{t('store.checkout.estimatedTotal')}</dt>
                    <dd className="font-extrabold text-primary-foreground">{formatVnd(subtotal)}</dd>
                </div>
            </dl>

            <Button type="submit" size="xl" className="w-full" isDisabled={isSubmitting}>
                {isSubmitting ? t('store.checkout.placing') : t('store.checkout.placeOrder')}
            </Button>
            <p className="text-xs text-muted-foreground">{t('store.checkout.priceNote')}</p>
        </aside>
    )
})

OrderSummary.displayName = 'OrderSummary'
