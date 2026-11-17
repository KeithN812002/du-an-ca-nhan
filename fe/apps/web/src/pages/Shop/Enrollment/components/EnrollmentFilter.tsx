import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { BsInput } from '@workspace/ui/components/Textfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { ShopFilter } from '../../shared/components/ShopFilter'
import { ENROLLMENT_STATUS_OPTIONS } from '../../shared/options'
import type { ShopOption } from '../../shared/types'
import type { EnrollmentFilterForm } from '../hooks/useEnrollmentFilters'

interface EnrollmentFilterProps {
    onSearch: (form: EnrollmentFilterForm) => void
    onReset: () => void
    courseOptions: ShopOption[]
}

export const EnrollmentFilter = memo(({ onSearch, onReset, courseOptions }: EnrollmentFilterProps) => {
    const { t } = useTranslation()

    return (
        <ShopFilter<EnrollmentFilterForm> onSearch={onSearch} onReset={onReset}>
            <BsInput
                label={t('shop.common.keyword')}
                name="keyword"
                placeholder={t('shop.enrollment.filter.keyword')}
            />
            <BsSelect
                label={t('shop.enrollment.fields.course')}
                name="courseId"
                options={courseOptions}
                valueKey="id"
                labelKey="name"
                skipTranslation
                isSearchable
                className="w-full"
            />
            <BsSelect
                label={t('common.status')}
                name="status"
                options={ENROLLMENT_STATUS_OPTIONS}
                valueKey="value"
                labelKey="label"
                selectionMode="multiple"
                className="w-full"
            />
        </ShopFilter>
    )
})
EnrollmentFilter.displayName = 'EnrollmentFilter'
