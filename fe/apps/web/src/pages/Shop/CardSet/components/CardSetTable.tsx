import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { StatusEnum } from '@/constants/options'
import { ActiveBadge } from '../../shared/components/ShopBadge'
import { ShopDataTable } from '../../shared/components/ShopDataTable'
import { formatDate, formatDateTime } from '../../shared/format'
import type { ShopTableProps } from '../../shared/hooks/useShopListState'
import { usePermittedActions, type PermittedAction } from '../../shared/hooks/usePermittedActions'
import type { CardSetResponse } from '../types'

interface CardSetTableProps extends ShopTableProps<CardSetResponse> {
    onEdit: (row: CardSetResponse) => void
    onDelete: (row: CardSetResponse) => void
}

export const CardSetTable = memo(({ onEdit, onDelete, ...tableProps }: CardSetTableProps) => {
    const { t } = useTranslation()

    const columns = useMemo<ColumnDef<CardSetResponse>[]>(
        () => [
            { header: t('shop.cardSet.fields.code'), accessorKey: 'code' },
            { header: t('shop.cardSet.fields.name'), accessorKey: 'name' },
            { header: t('shop.cardSet.fields.series'), accessorKey: 'series' },
            {
                header: t('shop.cardSet.fields.releaseDate'),
                accessorKey: 'releaseDate',
                cell: ({ getValue }) => formatDate(getValue<string | null>()),
            },
            {
                header: t('shop.cardSet.fields.productCount'),
                accessorKey: 'productCount',
                enableSorting: false,
                meta: { className: 'text-right tabular-nums' },
            },
            {
                header: t('common.status'),
                accessorKey: 'status',
                enableSorting: false,
                cell: ({ row }) => (
                    <div className="flex justify-center">
                        <ActiveBadge isActive={row.original.status === StatusEnum.ACTIVE} />
                    </div>
                ),
            },
            {
                header: t('common.audit.updatedDate'),
                accessorKey: 'updatedDate',
                cell: ({ getValue }) => formatDateTime(getValue<string | null>()),
            },
        ],
        [t],
    )

    const actionDefs = useMemo<PermittedAction<CardSetResponse>[]>(
        () => [
            { id: 'edit', type: 'edit', label: t('common.edit'), onClick: onEdit, permission: 'update' },
            { id: 'delete', type: 'delete', label: t('common.delete'), onClick: onDelete, permission: 'delete' },
        ],
        [t, onEdit, onDelete],
    )
    const actions = usePermittedActions(actionDefs)

    return <ShopDataTable {...tableProps} columns={columns} actions={actions} />
})
CardSetTable.displayName = 'CardSetTable'
