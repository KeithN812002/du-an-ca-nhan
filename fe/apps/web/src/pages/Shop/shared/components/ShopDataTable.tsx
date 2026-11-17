import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable, type ActionDef } from '@workspace/ui/components/DataTable'
import type { ShopTableProps } from '../hooks/useShopListState'

interface ShopDataTableProps<T extends { id: string }> extends ShopTableProps<T> {
    columns: ColumnDef<T>[]
    actions?: ActionDef<T>[]
}

/** DataTable preconfigured with the paging / sorting / empty-state wiring of the shop list screens. */
export function ShopDataTable<T extends { id: string }>({
    rows,
    columns,
    actions,
    startIndex,
    isLoading,
    isError,
    hasActiveFilter,
    sorting,
    onSortChange,
    pageNumber,
    pageSize,
    totalItems,
    totalPages,
    onPageChange,
    onPageSizeChange,
}: ShopDataTableProps<T>) {
    const { t } = useTranslation()
    const hasActions = !!actions && actions.length > 0

    return (
        <DataTable
            data={rows}
            columns={columns}
            actions={actions}
            startIndex={startIndex}
            isLoading={isLoading}
            isError={isError}
            hasActiveFilter={hasActiveFilter}
            t={t}
            scrollHeight="max(320px, calc(100dvh - 388px))"
            columnPinning={hasActions ? { right: ['actions'] } : undefined}
            enableSorting
            sorting={sorting}
            setSorting={onSortChange}
            pagination={{ pageNumber, pageSize, totalItems, totalPages, onPageChange, onPageSizeChange }}
        />
    )
}
