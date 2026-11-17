import { createFileRoute } from '@tanstack/react-router'
import CardDetailPage from '@/pages/Store/CardDetail'

export const Route = createFileRoute('/store/cards/$productId')({
    component: CardDetailPage,
})
