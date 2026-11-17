import { useTranslation } from 'react-i18next'
import { Badge } from '@workspace/ui/components/Badge'
import type { OrderStatus, PaymentStatus } from '../types'

const ORDER_STATUS_CLASS: Record<OrderStatus, string> = {
    PENDING: 'border-amber-300 bg-amber-50 text-amber-700',
    CONFIRMED: 'border-sky-300 bg-sky-50 text-sky-700',
    SHIPPING: 'border-indigo-300 bg-indigo-50 text-indigo-700',
    COMPLETED: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    CANCELLED: 'border-rose-300 bg-rose-50 text-rose-700',
}

const PAYMENT_STATUS_CLASS: Record<PaymentStatus, string> = {
    UNPAID: 'border-amber-300 bg-amber-50 text-amber-700',
    PAID: 'border-emerald-300 bg-emerald-50 text-emerald-700',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
    const { t } = useTranslation()
    return <Badge className={ORDER_STATUS_CLASS[status]}>{t(`store.orderStatus.${status}`)}</Badge>
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
    const { t } = useTranslation()
    return <Badge className={PAYMENT_STATUS_CLASS[status]}>{t(`store.paymentStatus.${status}`)}</Badge>
}
