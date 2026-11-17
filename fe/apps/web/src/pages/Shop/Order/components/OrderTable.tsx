import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@workspace/ui/components/Button'
import { ShopBadge } from '../../shared/components/ShopBadge'
import { ShopDataTable } from '../../shared/components/ShopDataTable'
import { formatDateTime, formatVnd } from '../../shared/format'
import type { ShopTableProps } from '../../shared/hooks/useShopListState'
import { usePermittedActions, type PermittedAction } from '../../shared/hooks/usePermittedActions'
import type { OrderResponse } from '../types'

interface OrderTableProps extends ShopTableProps<OrderResponse> {
    onOpen: (row: OrderResponse) => void
}

export const OrderTable = memo(({ onOpen, ...tableProps }: OrderTableProps) => {
    const { t } = useTranslation()

    const columns = useMemo<ColumnDef<OrderResponse>[]>(
        () => [
            {
                header: t('shop.order.fields.code'),
                accessorKey: 'code',
                cell: ({ row }) => (
                    <Button variant="link" onPress={() => onOpen(row.original)}>
                        {row.original.code}
                    </Button>
                ),
            },
            {
                header: t('common.audit.createdDate'),
                accessorKey: 'createdDate',
                cell: ({ getValue }) => formatDateTime(getValue<string>()),
            },
            { header: t('shop.order.fields.customerUsername'), accessorKey: 'customerUsername' },
            { header: t('shop.order.fields.receiverName'), accessorKey: 'receiverName' },
            { header: t('shop.order.fields.phone'), accessorKey: 'phone' },
            {
                header: t('shop.order.fields.itemCount'),
                accessorKey: 'itemCount',
                enableSorting: false,
                meta: { className: 'text-right tabular-nums' },
            },
            {
                header: t('shop.order.fields.total'),
                accessorKey: 'total',
                cell: ({ getValue }) => formatVnd(getValue<number>()),
                meta: { className: 'text-right tabular-nums' },
            },
            {
                header: t('shop.order.fields.paymentMethod'),
                accessorKey: 'paymentMethod',
                cell: ({ row }) => <ShopBadge enumName="paymentMethod" value={row.original.paymentMethod} />,
            },
            {
                header: t('shop.order.fields.paymentStatus'),
                accessorKey: 'paymentStatus',
                cell: ({ row }) => (
                    <div className="flex justify-center">
                        <ShopBadge enumName="paymentStatus" value={row.original.paymentStatus} />
                    </div>
                ),
            },
            {
                header: t('common.status'),
                accessorKey: 'status',
                cell: ({ row }) => (
                    <div className="flex justify-center">
                        <ShopBadge enumName="orderStatus" value={row.original.status} />
                    </div>
                ),
            },
        ],
        [t, onOpen],
    )

    const actionDefs = useMemo<PermittedAction<OrderResponse>[]>(
        () => [{ id: 'view', type: 'view', label: t('common.view'), onClick: onOpen }],
        [t, onOpen],
    )
    const actions = usePermittedActions(actionDefs)

    return <ShopDataTable {...tableProps} columns={columns} actions={actions} />
})
OrderTable.displayName = 'OrderTable'
