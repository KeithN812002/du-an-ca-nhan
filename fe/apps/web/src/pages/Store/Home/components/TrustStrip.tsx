import { CreditCard, GraduationCap, ShieldCheck, Truck } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function TrustStrip() {
    const { t } = useTranslation()
    const items = [
        { icon: ShieldCheck, title: t('store.home.trustAuthentic'), hint: t('store.home.trustAuthenticHint') },
        { icon: Truck, title: t('store.home.trustShipping'), hint: t('store.home.trustShippingHint') },
        { icon: CreditCard, title: t('store.home.trustPayment'), hint: t('store.home.trustPaymentHint') },
        { icon: GraduationCap, title: t('store.home.trustLearning'), hint: t('store.home.trustLearningHint') },
    ]

    return (
        <section className="grid grid-cols-1 gap-4 rounded-2xl border bg-background-secondary p-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(({ icon: Icon, title, hint }) => (
                <div key={title} className="flex items-start gap-3">
                    <Icon className="mt-0.5 size-6 shrink-0 text-red-500" />
                    <div>
                        <p className="text-sm font-semibold">{title}</p>
                        <p className="text-xs text-muted-foreground">{hint}</p>
                    </div>
                </div>
            ))}
        </section>
    )
}
