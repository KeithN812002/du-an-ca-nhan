import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ParseKeys } from 'i18next'
import { ArrowRight } from 'lucide-react'
import { Card } from '@workspace/ui/components/Card'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { ShopBadge } from '../../shared/components/ShopBadge'
import { formatDateTime } from '../../shared/format'
import { enumLabelKey } from '../../shared/options'
import type { OrderHistoryResponse } from '../../Order/types'

interface OrderHistoryTimelineProps {
    histories: OrderHistoryResponse[]
}

export const OrderHistoryTimeline = memo(({ histories }: OrderHistoryTimelineProps) => {
    const { t } = useTranslation()

    return (
        <Card className="gap-4 p-4">
            <h3 className="text-sm font-semibold">{t('shop.order.sections.history')}</h3>
            {histories.length === 0 ? (
                <EmptyState variant="compact" title={t('shop.order.history.empty')} className="py-4" />
            ) : (
                <ol className="ml-2 space-y-5 border-l pl-6">
                    {histories.map((history, index) => (
                        <li key={`${history.createdDate}-${index}`} className="relative">
                            <span className="absolute -left-[31px] top-1.5 size-2.5 rounded-full bg-primary ring-4 ring-background" />
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold">
                                    {t(enumLabelKey('orderAction', history.action) as ParseKeys)}
                                </span>
                                {history.fromStatus && (
                                    <>
                                        <ShopBadge enumName="orderStatus" value={history.fromStatus} />
                                        <ArrowRight className="size-3.5 text-muted-foreground" />
                                    </>
                                )}
                                <ShopBadge enumName="orderStatus" value={history.toStatus} />
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {[
                                    t(enumLabelKey('orderSource', history.source) as ParseKeys),
                                    history.createdBy,
                                    formatDateTime(history.createdDate),
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                            {history.note && <p className="mt-1 text-sm">{history.note}</p>}
                        </li>
                    ))}
                </ol>
            )}
        </Card>
    )
})
OrderHistoryTimeline.displayName = 'OrderHistoryTimeline'
