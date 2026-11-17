import { ORDER_PAGE_SIZE, ORDER_STATUSES } from '../shared/constants'
import type { MyOrderSearchParams, OrderStatus } from '../shared/types'
import { pickEnumArray, pickPage } from '../shared/utils/search-params'

export interface OrderSearch {
    status?: OrderStatus[]
    page?: number
}

export const parseOrderSearch = (raw: Record<string, unknown>): OrderSearch => ({
    status: pickEnumArray(raw.status, ORDER_STATUSES),
    page: pickPage(raw.page),
})

export const toOrderParams = (search: OrderSearch): MyOrderSearchParams => ({
    status: search.status,
    pageNumber: search.page ?? 1,
    pageSize: ORDER_PAGE_SIZE,
})
