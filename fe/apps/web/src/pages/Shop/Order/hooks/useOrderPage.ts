import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMenuLocalizedTitle, useMenuRoute } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { useShopListView } from '../../shared/hooks/useShopListState'
import { SHOP_PAGE_FOLDER } from '../../shared/types'
import type { OrderResponse } from '../types'
import { useOrders } from './index'
import { useOrderFilters } from './useOrderFilters'

export const useOrderPage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const { navigateToPage } = useMenuRoute()
    const list = useOrderFilters()
    const query = useOrders(list.filters, list.refreshTrigger)
    const { showFullSkeleton, tableProps } = useShopListView(query, list)

    const handleOpen = useCallback(
        (row: OrderResponse) =>
            navigateToPage(menuItem.MenuCode, SHOP_PAGE_FOLDER.orderDetail, { id: row.id }),
        [navigateToPage, menuItem.MenuCode],
    )

    const { methods, onSearch, onReset } = list
    const filterProps = useMemo(() => ({ methods, onSearch, onReset }), [methods, onSearch, onReset])
    const tableViewProps = useMemo(() => ({ ...tableProps, onOpen: handleOpen }), [tableProps, handleOpen])

    return { t, title, showFullSkeleton, filterProps, tableProps: tableViewProps }
}
