import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { BsInput } from '@workspace/ui/components/Textfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { BsDateRangePicker } from '@workspace/ui/components/DatePicker'
import { ShopFilter } from '../../shared/components/ShopFilter'
import { ORDER_STATUS_OPTIONS, PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS } from '../../shared/options'
import type { OrderFilterForm } from '../hooks/useOrderFilters'

interface OrderFilterProps {
    onSearch: (form: OrderFilterForm) => void
    onReset: () => void
}

export const OrderFilter = memo(({ onSearch, onReset }: OrderFilterProps) => {
    const { t } = useTranslation()

    return (
        <ShopFilter<OrderFilterForm> onSearch={onSearch} onReset={onReset}>
            <BsInput label={t('shop.common.keyword')} name="keyword" placeholder={t('shop.order.filter.keyword')} />
            <BsSelect
                label={t('common.status')}
                name="status"
                options={ORDER_STATUS_OPTIONS}
                valueKey="value"
                labelKey="label"
                selectionMode="multiple"
                className="w-full"
            />
            <BsSelect
                label={t('shop.order.fields.paymentStatus')}
                name="paymentStatus"
                options={PAYMENT_STATUS_OPTIONS}
                valueKey="value"
                labelKey="label"
                selectionMode="multiple"
                className="w-full"
            />
            <BsSelect
                label={t('shop.order.fields.paymentMethod')}
                name="paymentMethod"
                options={PAYMENT_METHOD_OPTIONS}
                valueKey="value"
                labelKey="label"
                className="w-full"
            />
            <BsDateRangePicker label={t('common.audit.createdDate')} name="createdDateRange" />
        </ShopFilter>
    )
})
OrderFilter.displayName = 'OrderFilter'
