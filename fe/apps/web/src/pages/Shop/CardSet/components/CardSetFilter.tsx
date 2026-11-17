import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { BsInput } from '@workspace/ui/components/Textfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { STATUS_OPTIONS } from '@/constants/options'
import { ShopFilter } from '../../shared/components/ShopFilter'
import type { CardSetFilterForm } from '../hooks/useCardSetFilters'

interface CardSetFilterProps {
    onSearch: (form: CardSetFilterForm) => void
    onReset: () => void
}

export const CardSetFilter = memo(({ onSearch, onReset }: CardSetFilterProps) => {
    const { t } = useTranslation()

    return (
        <ShopFilter<CardSetFilterForm> onSearch={onSearch} onReset={onReset}>
            <BsInput label={t('shop.common.keyword')} name="keyword" placeholder={t('shop.cardSet.filter.keyword')} />
            <BsSelect
                label={t('common.status')}
                name="status"
                options={STATUS_OPTIONS}
                valueKey="value"
                labelKey="label"
                selectionMode="multiple"
                className="w-full"
            />
        </ShopFilter>
    )
})
CardSetFilter.displayName = 'CardSetFilter'
