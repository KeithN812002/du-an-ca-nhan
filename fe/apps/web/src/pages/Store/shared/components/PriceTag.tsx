import { useTranslation } from 'react-i18next'
import { cn } from '@workspace/ui/lib/utils'
import { formatVnd } from '../utils/format'

interface PriceTagProps {
    price: number
    listPrice?: number | null
    className?: string
}

/** Sale price, "Free" for 0, and the struck-through list price when it is higher. */
export function PriceTag({ price, listPrice, className }: PriceTagProps) {
    const { t } = useTranslation()

    return (
        <span className={cn('inline-flex flex-wrap items-baseline gap-x-2', className)}>
            <span className="font-bold text-primary-foreground">
                {price === 0 ? t('store.common.free') : formatVnd(price)}
            </span>
            {listPrice != null && listPrice > price && (
                <span className="text-xs text-muted-foreground line-through">{formatVnd(listPrice)}</span>
            )}
        </span>
    )
}
