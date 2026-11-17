import { useCallback, useMemo } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useStoreSession } from '../../shared/hooks/useStoreSession'
import { useMyOrders } from '../../shared/hooks/useStoreQueries'
import type { OrderStatus } from '../../shared/types'
import { toOrderParams } from '../search'

const ROUTE_ID = '/store/account/orders/'

export function useMyOrdersPage() {
    const { t } = useTranslation()
    const { isLoggedIn } = useStoreSession()
    const search = useSearch({ from: ROUTE_ID })
    const navigate = useNavigate({ from: ROUTE_ID })
    const params = useMemo(() => toOrderParams(search), [search])
    const orders = useMyOrders(params, isLoggedIn)

    const setStatus = useCallback(
        (status: OrderStatus[] | undefined) => {
            void navigate({ search: { status } })
        },
        [navigate],
    )

    const setPage = useCallback(
        (page: number) => {
            void navigate({ search: prev => ({ ...prev, page: page > 1 ? page : undefined }) })
        },
        [navigate],
    )

    return { t, isLoggedIn, search, orders, hasActiveFilter: !!search.status, setStatus, setPage }
}
