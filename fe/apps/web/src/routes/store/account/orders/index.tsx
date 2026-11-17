import { createFileRoute } from '@tanstack/react-router'
import MyOrdersPage from '@/pages/Store/MyOrders'
import { parseOrderSearch } from '@/pages/Store/MyOrders/search'

export const Route = createFileRoute('/store/account/orders/')({
    validateSearch: parseOrderSearch,
    component: MyOrdersPage,
})
