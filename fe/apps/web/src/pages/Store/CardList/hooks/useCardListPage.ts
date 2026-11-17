import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useCardSets, useStoreProducts } from '../../shared/hooks/useStoreQueries'
import { hasActiveCardFilter, toProductParams, type CardSearch } from '../search'

const ROUTE_ID = '/store/cards/'

export function useCardListPage() {
    const { t } = useTranslation()
    const search = useSearch({ from: ROUTE_ID })
    const navigate = useNavigate({ from: ROUTE_ID })
    const [isFilterOpen, setIsFilterOpen] = useState(false)

    const cardSets = useCardSets()
    const params = useMemo(() => toProductParams(search), [search])
    const products = useStoreProducts(params)

    // Any filter/sort change goes back to page 1; only `setPage` keeps the page.
    const updateSearch = useCallback(
        (patch: Partial<CardSearch>) => {
            void navigate({ search: prev => ({ ...prev, ...patch, page: undefined }) })
        },
        [navigate],
    )

    const setPage = useCallback(
        (page: number) => {
            void navigate({ search: prev => ({ ...prev, page: page > 1 ? page : undefined }) })
        },
        [navigate],
    )

    const resetFilters = useCallback(() => {
        void navigate({ search: prev => ({ sort: prev.sort }) })
    }, [navigate])

    return {
        t,
        search,
        cardSets: cardSets.data ?? [],
        products,
        hasActiveFilter: hasActiveCardFilter(search),
        isFilterOpen,
        toggleFilter: () => setIsFilterOpen(open => !open),
        updateSearch,
        setPage,
        resetFilters,
    }
}
