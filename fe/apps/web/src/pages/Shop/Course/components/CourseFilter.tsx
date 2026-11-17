import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { BsInput } from '@workspace/ui/components/Textfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { ShopFilter } from '../../shared/components/ShopFilter'
import { COURSE_LEVEL_OPTIONS, PUBLISH_STATUS_OPTIONS } from '../../shared/options'
import type { CourseFilterForm } from '../hooks/useCourseFilters'

interface CourseFilterProps {
    onSearch: (form: CourseFilterForm) => void
    onReset: () => void
}

export const CourseFilter = memo(({ onSearch, onReset }: CourseFilterProps) => {
    const { t } = useTranslation()

    return (
        <ShopFilter<CourseFilterForm> onSearch={onSearch} onReset={onReset}>
            <BsInput label={t('shop.common.keyword')} name="keyword" placeholder={t('shop.course.filter.keyword')} />
            <BsSelect
                label={t('shop.course.fields.level')}
                name="level"
                options={COURSE_LEVEL_OPTIONS}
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
CourseFilter.displayName = 'CourseFilter'
