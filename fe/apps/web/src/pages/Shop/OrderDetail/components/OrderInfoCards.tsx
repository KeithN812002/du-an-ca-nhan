import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@workspace/ui/components/Card'
import { formatDateTime, formatVnd } from '../../shared/format'
import type { OrderDetailResponse } from '../../Order/types'
import { InfoItem } from './InfoItem'

interface OrderInfoCardsProps {
    order: OrderDetailResponse
}

export const OrderInfoCards = memo(({ order }: OrderInfoCardsProps) => {
    const { t } = useTranslation()

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-4 p-4">
                <h3 className="text-sm font-semibold">{t('shop.order.sections.receiver')}</h3>
                <dl className="grid gap-4 sm:grid-cols-2">
                    <InfoItem label={t('shop.order.fields.receiverName')}>{order.receiverName}</InfoItem>
                    <InfoItem label={t('shop.order.fields.phone')}>{order.phone}</InfoItem>
                    <InfoItem label={t('shop.order.fields.email')}>{order.email}</InfoItem>
                    <InfoItem label={t('shop.order.fields.shippingAddress')}>{order.shippingAddress}</InfoItem>
                    <InfoItem label={t('shop.order.fields.note')}>{order.note}</InfoItem>
                </dl>
            </Card>

            <Card className="gap-4 p-4">
                <h3 className="text-sm font-semibold">{t('shop.order.sections.payment')}</h3>
                <dl className="grid gap-4 sm:grid-cols-2">
                    <InfoItem label={t('shop.order.fields.subtotal')}>{formatVnd(order.subtotal)}</InfoItem>
                    <InfoItem label={t('shop.order.fields.shippingFee')}>{formatVnd(order.shippingFee)}</InfoItem>
                    <InfoItem label={t('shop.order.fields.total')}>{formatVnd(order.total)}</InfoItem>
                    <InfoItem label={t('shop.order.fields.paidAt')}>{formatDateTime(order.paidAt)}</InfoItem>
                    {order.cancelReason && (
                        <div className="sm:col-span-2">
                            <InfoItem label={t('shop.order.fields.cancelReason')}>{order.cancelReason}</InfoItem>
                        </div>
                    )}
                </dl>
            </Card>
        </div>
    )
})
OrderInfoCards.displayName = 'OrderInfoCards'
