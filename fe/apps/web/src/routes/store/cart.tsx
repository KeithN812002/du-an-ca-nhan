import { createFileRoute } from '@tanstack/react-router'
import CartPage from '@/pages/Store/Cart'

export const Route = createFileRoute('/store/cart')({
    component: CartPage,
})
