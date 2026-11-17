import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { BsInput } from '@workspace/ui/components/Textfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { ShopFilter } from '../../shared/components/ShopFilter'
import { CARD_RARITY_OPTIONS, PRODUCT_TYPE_OPTIONS, PUBLISH_STATUS_OPTIONS } from '../../shared/options'
import type { ShopOption } from '../../shared/types'
import type { ProductFilterForm } from '../hooks/useProductFilters'

interface ProductFilterProps {
    onSearch: (form: ProductFilterForm) => void
    onReset: () => void
    cardSetOptions: ShopOption[]
}

export const ProductFilter = memo(({ onSearch, onReset, cardSetOptions }: ProductFilterProps) => {
    const { t } = useTranslation()

    return (
        <ShopFilter<ProductFilterForm> onSearch={onSearch} onReset={onReset}>
            <BsInput
                label={t('shop.common.keyword')}
                name="keyword"
                placeholder={t('shop.product.filter.keyword')}
            />
            <BsSelect
                label={t('shop.product.fields.productType')}
                name="productType"
                options={PRODUCT_TYPE_OPTIONS}
                valueKey="value"
                labelKey="label"
                className="w-full"
            />
            <BsSelect
                label={t('shop.product.fields.cardSet')}
                name="cardSetId"
                options={cardSetOptions}
                valueKey="id"
                labelKey="name"
                skipTranslation
                isSearchable
                className="w-full"
            />
            <BsSelect
                label={t('shop.product.fields.rarity')}
                name="rarity"
                options={CARD_RARITY_OPTIONS}
                valueKey="value"
                labelKey="label"
                selectionMode="multiple"
                className="w-full"
            />
            <BsSelect
                label={t('common.status')}
                name="status"
                options={PUBLISH_STATUS_OPTIONS}
                valueKey="value"
                labelKey="label"
                selectionMode="multiple"
                className="w-full"
            />
        </ShopFilter>
    )
})
ProductFilter.displayName = 'ProductFilter'
