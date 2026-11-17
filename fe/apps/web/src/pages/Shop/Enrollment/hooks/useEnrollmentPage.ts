import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMenuLocalizedTitle } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { useShopListView } from '../../shared/hooks/useShopListState'
import { useCourseOptions } from '../../shared/hooks/useShopOptions'
import { useEnrollments } from './index'
import { useEnrollmentFilters } from './useEnrollmentFilters'

export const useEnrollmentPage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const list = useEnrollmentFilters()
    const query = useEnrollments(list.filters, list.refreshTrigger)
    const { showFullSkeleton, tableProps } = useShopListView(query, list)
    const courseOptions = useCourseOptions()

    const { methods, onSearch, onReset } = list
    const filterProps = useMemo(
        () => ({ methods, onSearch, onReset, courseOptions: courseOptions.data ?? [] }),
        [methods, onSearch, onReset, courseOptions.data],
    )

    return { t, title, showFullSkeleton, filterProps, tableProps }
}
