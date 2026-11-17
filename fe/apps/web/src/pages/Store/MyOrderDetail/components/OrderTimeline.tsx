import { useTranslation } from 'react-i18next'
import { ORDER_ACTIONS } from '../../shared/constants'
import type { OrderHistory } from '../../shared/types'
import { formatDateTime } from '../../shared/utils/format'

export function OrderTimeline({ histories }: { histories: OrderHistory[] }) {
    const { t } = useTranslation()

    return (
        <ol className="space-y-4 border-l pl-5">
            {histories.map((history, index) => {
                const action = ORDER_ACTIONS.find(a => a === history.action)
                return (
                    <li key={`${history.action}-${history.createdDate}-${index}`} className="relative">
                        <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-primary" />
                        <p className="text-sm font-semibold">
                            {action ? t(`store.orderAction.${action}`) : history.action}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {history.fromStatus
                                ? `${t(`store.orderStatus.${history.fromStatus}`)} → ${t(`store.orderStatus.${history.toStatus}`)}`
                                : t(`store.orderStatus.${history.toStatus}`)}
                            {' · '}
                            {formatDateTime(history.createdDate)}
                        </p>
                        {history.note && <p className="mt-0.5 text-sm text-foreground/80">{history.note}</p>}
                    </li>
                )
            })}
        </ol>
    )
}
