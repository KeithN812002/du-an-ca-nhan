import type { PaginatedResponse } from '@/types/api.types'
import { fetchById, postId, postJson, searchPage } from '../../shared/api'
import type { OrderCancelRequest, OrderDetailResponse, OrderFilterRequest, OrderResponse } from '../types'

const BASE = 'shop/order'

export const searchOrders = (params: OrderFilterRequest): Promise<PaginatedResponse<OrderResponse>> =>
    searchPage<OrderResponse>(`${BASE}/search`, params)

export const fetchOrderDetail = (id: string): Promise<OrderDetailResponse | undefined> =>
    fetchById<OrderDetailResponse>(BASE, id)

export const confirmOrder = (id: string): Promise<void> => postId(`${BASE}/confirm`, id)

export const confirmOrderPayment = (id: string): Promise<void> => postId(`${BASE}/confirm-payment`, id)

export const shipOrder = (id: string): Promise<void> => postId(`${BASE}/ship`, id)

export const completeOrder = (id: string): Promise<void> => postId(`${BASE}/complete`, id)

export const cancelOrder = (data: OrderCancelRequest): Promise<void> => postJson(`${BASE}/cancel`, data)
