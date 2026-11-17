import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMenuLocalizedTitle } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { useShopListView } from '../../shared/hooks/useShopListState'
import { useCardSets } from './index'
import { useCardSetFilters } from './useCardSetFilters'
import { useCardSetMutations } from './useCardSetMutations'

export const useCardSetPage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const list = useCardSetFilters()
    const query = useCardSets(list.filters, list.refreshTrigger)
    const { showFullSkeleton, tableProps } = useShopListView(query, list)
    const { dialog, handleAdd, handleEdit, handleClose, handleDelete, handleSubmit, isSaving, isPending, loadingMessage } =
        useCardSetMutations()

    const { methods, onSearch, onReset } = list
    const filterProps = useMemo(() => ({ methods, onSearch, onReset }), [methods, onSearch, onReset])

    const tableViewProps = useMemo(
        () => ({ ...tableProps, onEdit: handleEdit, onDelete: handleDelete }),
        [tableProps, handleEdit, handleDelete],
    )

    const dialogProps = useMemo(
        () => ({
            isOpen: dialog.isOpen,
            row: dialog.row,
            isPending: isSaving,
            onClose: handleClose,
            onSubmit: handleSubmit,
        }),
        [dialog, isSaving, handleClose, handleSubmit],
    )

    return {
        t,
        title,
        finalLoading: isPending,
        loadingMessage,
        showFullSkeleton,
        handleAdd,
        filterProps,
        tableProps: tableViewProps,
        dialogProps,
    }
}
