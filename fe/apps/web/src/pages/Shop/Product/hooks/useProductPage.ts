import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMenuLocalizedTitle, useMenuRoute } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { confirmDelete } from '../../shared/confirmDelete'
import { useShopListView } from '../../shared/hooks/useShopListState'
import { useCardSetOptions } from '../../shared/hooks/useShopOptions'
import { NEW_RECORD_ID, SHOP_PAGE_FOLDER } from '../../shared/types'
import type { ProductResponse } from '../types'
import { useDeleteProduct, useProducts } from './index'
import { useProductFilters } from './useProductFilters'

export const useProductPage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const { navigateToPage } = useMenuRoute()
    const list = useProductFilters()
    const query = useProducts(list.filters, list.refreshTrigger)
    const { showFullSkeleton, tableProps } = useShopListView(query, list)
    const cardSetOptions = useCardSetOptions()
    const deleteMutation = useDeleteProduct()

    const openDetail = useCallback(
        (id: string) => navigateToPage(menuItem.MenuCode, SHOP_PAGE_FOLDER.productDetail, { id }),
        [navigateToPage, menuItem.MenuCode],
    )
    const handleAdd = useCallback(() => openDetail(NEW_RECORD_ID), [openDetail])
    const handleOpen = useCallback((row: ProductResponse) => openDetail(row.id), [openDetail])

    const handleDelete = useCallback(
        (row: ProductResponse) =>
            confirmDelete(t, t('shop.product.messages.confirmDelete', { name: row.name }), () =>
                deleteMutation.mutateAsync(row.id),
            ),
        [t, deleteMutation],
    )

    const { methods, onSearch, onReset } = list
    const filterProps = useMemo(
        () => ({ methods, onSearch, onReset, cardSetOptions: cardSetOptions.data ?? [] }),
        [methods, onSearch, onReset, cardSetOptions.data],
    )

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
