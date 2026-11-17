import { createFileRoute } from '@tanstack/react-router'
import CardListPage from '@/pages/Store/CardList'
import { parseCardSearch } from '@/pages/Store/CardList/search'

export const Route = createFileRoute('/store/cards/')({
    validateSearch: parseCardSearch,
    component: CardListPage,
})
