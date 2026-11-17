import { createFileRoute } from '@tanstack/react-router'
import CheckoutPage from '@/pages/Store/Checkout'

export const Route = createFileRoute('/store/checkout')({
    component: CheckoutPage,
})
