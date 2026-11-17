import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMenuLocalizedTitle, useMenuRoute } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { confirmDelete } from '../../shared/confirmDelete'
import { useShopListView } from '../../shared/hooks/useShopListState'
import { NEW_RECORD_ID, SHOP_PAGE_FOLDER } from '../../shared/types'
import type { CourseResponse } from '../types'
import { useCourses, useDeleteCourse } from './index'
import { useCourseFilters } from './useCourseFilters'

export const useCoursePage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const { navigateToPage } = useMenuRoute()
    const list = useCourseFilters()
    const query = useCourses(list.filters, list.refreshTrigger)
    const { showFullSkeleton, tableProps } = useShopListView(query, list)
    const deleteMutation = useDeleteCourse()

    const openDetail = useCallback(
        (id: string) => navigateToPage(menuItem.MenuCode, SHOP_PAGE_FOLDER.courseDetail, { id }),
        [navigateToPage, menuItem.MenuCode],
    )
    const handleAdd = useCallback(() => openDetail(NEW_RECORD_ID), [openDetail])
    const handleOpen = useCallback((row: CourseResponse) => openDetail(row.id), [openDetail])

    const handleDelete = useCallback(
        (row: CourseResponse) =>
            confirmDelete(t, t('shop.course.messages.confirmDelete', { name: row.title }), () =>
                deleteMutation.mutateAsync(row.id),
            ),
        [t, deleteMutation],
    )

    const { methods, onSearch, onReset } = list
    const filterProps = useMemo(() => ({ methods, onSearch, onReset }), [methods, onSearch, onReset])

    const tableViewProps = useMemo(
        () => ({ ...tableProps, onOpen: handleOpen, onDelete: handleDelete }),
        [tableProps, handleOpen, handleDelete],
    )

    return {
        t,
        title,
        finalLoading: deleteMutation.isPending,
        loadingMessage: t('common.deleting'),
        showFullSkeleton,
        handleAdd,
        filterProps,
        tableProps: tableViewProps,
    }
}
