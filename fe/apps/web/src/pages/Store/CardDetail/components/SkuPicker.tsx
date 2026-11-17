import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Radio, RadioGroup } from '@workspace/ui/components/RadioGroup'
import { cn } from '@workspace/ui/lib/utils'
import { formatVnd } from '../../shared/utils/format'
import type { StoreSku } from '../../shared/types'

interface SkuPickerProps {
    skus: StoreSku[]
    selectedSkuId: string | null
    onSelect: (skuId: string) => void
}

const GRID = 'grid grid-cols-[1fr_1fr_1.2fr_1fr] items-center gap-3'

const SkuStock = ({ sku }: { sku: StoreSku }) => {
    const { t } = useTranslation()
    if (!sku.inStock) return <span className="text-destructive">{t('store.common.outOfStock')}</span>
    // The API caps the quantity at 10, so 10 means "10 or more".
    if (sku.stockQty >= 10) return <span className="text-emerald-600">{t('store.common.inStock')}</span>
    return <span className="text-amber-600">{t('store.cardDetail.onlyLeft', { count: sku.stockQty })}</span>
}

/** SKU table: one selectable row per condition + language variant. */
export const SkuPicker = memo(({ skus, selectedSkuId, onSelect }: SkuPickerProps) => {
    const { t } = useTranslation()

    return (
        <div className="space-y-2">
            <div className={cn(GRID, 'px-3 pl-9 text-xs font-semibold uppercase tracking-wider text-muted-foreground')}>
                <span>{t('store.cardDetail.condition')}</span>
                <span>{t('store.cardDetail.language')}</span>
                <span>{t('store.cardDetail.price')}</span>
                <span>{t('store.cardDetail.stock')}</span>
            </div>
            <RadioGroup
                aria-label={t('store.cardDetail.selectVariant')}
                value={selectedSkuId ?? ''}
                onChange={onSelect}
                className="gap-2"
            >
                {skus.map(sku => (
                    <Radio
                        key={sku.id}
                        value={sku.id}
                        isDisabled={!sku.inStock}
                        className="rounded-lg border px-3 py-2.5 transition-colors data-[selected]:border-primary data-[selected]:bg-primary/5 data-[disabled]:bg-muted/50"
                    >
                        <span className={cn(GRID, 'w-full text-sm')}>
                            <span className="font-medium">{t(`store.condition.${sku.cardCondition}`)}</span>
                            <span>{t(`store.language.${sku.language}`)}</span>
                            <span className="font-bold text-primary-foreground">{formatVnd(sku.price)}</span>
                            <SkuStock sku={sku} />
                        </span>
                    </Radio>
                ))}
            </RadioGroup>
        </div>
    )
})

SkuPicker.displayName = 'SkuPicker'
