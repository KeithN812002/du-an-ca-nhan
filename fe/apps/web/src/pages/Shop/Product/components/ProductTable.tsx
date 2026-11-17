import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@workspace/ui/components/Button'
import { ImagePreview } from '../../shared/components/ImagePreview'
import { ShopBadge } from '../../shared/components/ShopBadge'
import { ShopDataTable } from '../../shared/components/ShopDataTable'
import { formatDateTime, formatVnd } from '../../shared/format'
import type { ShopTableProps } from '../../shared/hooks/useShopListState'
import { usePermittedActions, type PermittedAction } from '../../shared/hooks/usePermittedActions'
import type { ProductResponse } from '../types'

interface ProductTableProps extends ShopTableProps<ProductResponse> {
    onOpen: (row: ProductResponse) => void
    onDelete: (row: ProductResponse) => void
}

export const ProductTable = memo(({ onOpen, onDelete, ...tableProps }: ProductTableProps) => {
    const { t } = useTranslation()

    const columns = useMemo<ColumnDef<ProductResponse>[]>(
        () => [
            {
                header: t('shop.product.fields.image'),
                id: 'image',
                enableSorting: false,
                cell: ({ row }) => <ImagePreview url={row.original.imageUrl} alt={row.original.name} />,
            },
            {
                header: t('shop.product.fields.code'),
                accessorKey: 'code',
                cell: ({ row }) => (
                    <Button variant="link" onPress={() => onOpen(row.original)}>
                        {row.original.code}
                    </Button>
                ),
            },
            { header: t('shop.product.fields.name'), accessorKey: 'name' },
            { header: t('shop.product.fields.cardSet'), accessorKey: 'cardSetName', enableSorting: false },
            { header: t('shop.product.fields.cardNumber'), accessorKey: 'cardNumber' },
            {
                header: t('shop.product.fields.rarity'),
                accessorKey: 'rarity',
                cell: ({ row }) => <ShopBadge enumName="cardRarity" value={row.original.rarity} />,
            },
            {
                header: t('shop.product.fields.minPrice'),
                accessorKey: 'minPrice',
                enableSorting: false,
                cell: ({ getValue }) => formatVnd(getValue<number | null>()),
                meta: { className: 'text-right tabular-nums' },
            },
            {
                header: t('shop.product.fields.totalStock'),
                accessorKey: 'totalStock',
                enableSorting: false,
                meta: { className: 'text-right tabular-nums' },
            },
            {
                header: t('common.status'),
                accessorKey: 'status',
                cell: ({ row }) => (
                    <div className="flex justify-center">
                        <ShopBadge enumName="publishStatus" value={row.original.status} />
                    </div>
                ),
            },
            {
                header: t('common.audit.updatedDate'),
                accessorKey: 'updatedDate',
                cell: ({ getValue }) => formatDateTime(getValue<string | null>()),
            },
        ],
        [t, onOpen],
    )

    const actionDefs = useMemo<PermittedAction<ProductResponse>[]>(
        () => [
            { id: 'edit', type: 'edit', label: t('common.edit'), onClick: onOpen },
            {
                id: 'delete',
                type: 'delete',
                label: t('common.delete'),
                onClick: onDelete,
                permission: 'delete',
                showWhen: row => row.status === 'DRAFT',
            },
        ],
        [t, onOpen, onDelete],
    )
    const actions = usePermittedActions(actionDefs)

    return <ShopDataTable {...tableProps} columns={columns} actions={actions} />
})
ProductTable.displayName = 'ProductTable'
