import { createFileRoute } from '@tanstack/react-router'
import MyOrderDetailPage from '@/pages/Store/MyOrderDetail'

export const Route = createFileRoute('/store/account/orders/$orderId')({
    component: MyOrderDetailPage,
})
