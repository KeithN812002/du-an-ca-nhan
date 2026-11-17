import { memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { Progress } from '@workspace/ui/components/Progress'
import { ShopBadge } from '../../shared/components/ShopBadge'
import { ShopDataTable } from '../../shared/components/ShopDataTable'
import { formatDateTime } from '../../shared/format'
import type { ShopTableProps } from '../../shared/hooks/useShopListState'
import type { EnrollmentResponse } from '../types'

export const EnrollmentTable = memo((tableProps: ShopTableProps<EnrollmentResponse>) => {
    const { t } = useTranslation()

    const columns = useMemo<ColumnDef<EnrollmentResponse>[]>(
        () => [
            { header: t('shop.enrollment.fields.username'), accessorKey: 'username' },
            { header: t('shop.enrollment.fields.courseTitle'), accessorKey: 'courseTitle', enableSorting: false },
            { header: t('shop.enrollment.fields.orderCode'), accessorKey: 'orderCode', enableSorting: false },
            {
                header: t('shop.enrollment.fields.enrolledAt'),
                accessorKey: 'enrolledAt',
                cell: ({ getValue }) => formatDateTime(getValue<string>()),
            },
            {
                header: t('shop.enrollment.fields.progress'),
                accessorKey: 'progressPercent',
                enableSorting: false,
                cell: ({ getValue }) => {
                    const percent = Math.min(100, Math.max(0, getValue<number>() ?? 0))
                    return (
                        <div className="flex items-center gap-2">
                            <Progress
                                value={percent}
                                aria-label={t('shop.enrollment.fields.progress')}
                                className="w-32"
                                barClassName="h-2"
                            />
                            <span className="w-10 text-right text-xs tabular-nums">{percent}%</span>
                        </div>
                    )
                },
            },
            {
                header: t('common.status'),
                accessorKey: 'status',
                cell: ({ row }) => (
                    <div className="flex justify-center">
                        <ShopBadge enumName="enrollmentStatus" value={row.original.status} />
                    </div>
                ),
            },
        ],
        [t],
    )

    return <ShopDataTable {...tableProps} columns={columns} />
})
EnrollmentTable.displayName = 'EnrollmentTable'
