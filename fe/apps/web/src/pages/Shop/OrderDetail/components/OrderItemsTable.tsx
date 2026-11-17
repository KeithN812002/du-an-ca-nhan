import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@workspace/ui/components/Card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/Table'
import { ImagePreview } from '../../shared/components/ImagePreview'
import { ShopBadge } from '../../shared/components/ShopBadge'
import { formatVnd } from '../../shared/format'
import type { OrderItemResponse } from '../../Order/types'

interface OrderItemsTableProps {
    items: OrderItemResponse[]
}

export const OrderItemsTable = memo(({ items }: OrderItemsTableProps) => {
    const { t } = useTranslation()

    return (
        <Card className="gap-4 p-4">
            <h3 className="text-sm font-semibold">{t('shop.order.sections.items', { count: items.length })}</h3>
            <Table className="min-w-[760px]">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-16">{t('shop.order.item.image')}</TableHead>
                        <TableHead>{t('shop.order.item.name')}</TableHead>
                        <TableHead>{t('shop.order.item.detail')}</TableHead>
                        <TableHead>{t('shop.order.item.type')}</TableHead>
                        <TableHead className="text-right">{t('shop.order.item.unitPrice')}</TableHead>
                        <TableHead className="text-right">{t('shop.order.item.quantity')}</TableHead>
                        <TableHead className="text-right">{t('shop.order.item.lineTotal')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {items.map(item => (
                        <TableRow key={item.id}>
                            <TableCell>
                                <ImagePreview url={item.imageUrl} alt={item.itemName} />
                            </TableCell>
                            <TableCell className="font-medium">{item.itemName}</TableCell>
                            <TableCell>{item.itemDetail}</TableCell>
                            <TableCell>
                                <ShopBadge enumName="orderItemType" value={item.itemType} />
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{formatVnd(item.unitPrice)}</TableCell>
                            <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                            <TableCell className="text-right tabular-nums">{formatVnd(item.lineTotal)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
    )
})
OrderItemsTable.displayName = 'OrderItemsTable'
