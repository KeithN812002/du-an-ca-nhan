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
import type { CourseResponse } from '../types'

interface CourseTableProps extends ShopTableProps<CourseResponse> {
    onOpen: (row: CourseResponse) => void
    onDelete: (row: CourseResponse) => void
}

export const CourseTable = memo(({ onOpen, onDelete, ...tableProps }: CourseTableProps) => {
    const { t } = useTranslation()

    const columns = useMemo<ColumnDef<CourseResponse>[]>(
        () => [
            {
                header: t('shop.course.fields.thumbnail'),
                id: 'thumbnail',
                enableSorting: false,
                cell: ({ row }) => <ImagePreview url={row.original.thumbnailUrl} alt={row.original.title} />,
            },
            {
                header: t('shop.course.fields.code'),
                accessorKey: 'code',
                cell: ({ row }) => (
                    <Button variant="link" onPress={() => onOpen(row.original)}>
                        {row.original.code}
                    </Button>
                ),
            },
            { header: t('shop.course.fields.title'), accessorKey: 'title' },
            {
                header: t('shop.course.fields.level'),
                accessorKey: 'level',
                cell: ({ row }) => <ShopBadge enumName="courseLevel" value={row.original.level} />,
            },
            {
                header: t('shop.course.fields.price'),
                accessorKey: 'price',
                cell: ({ getValue }) => formatVnd(getValue<number>()),
                meta: { className: 'text-right tabular-nums' },
            },
            {
                header: t('shop.course.fields.lessonCount'),
                accessorKey: 'lessonCount',
                enableSorting: false,
                meta: { className: 'text-right tabular-nums' },
            },
            {
                header: t('shop.course.fields.enrollmentCount'),
                accessorKey: 'enrollmentCount',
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

    const actionDefs = useMemo<PermittedAction<CourseResponse>[]>(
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
CourseTable.displayName = 'CourseTable'
