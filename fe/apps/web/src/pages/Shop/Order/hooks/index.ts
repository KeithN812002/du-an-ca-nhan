import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useShopMutation } from '../../shared/hooks/useShopMutation'
import * as orderService from '../services/orderService'
import type { OrderFilterRequest } from '../types'

export const orderKeys = {
    all: ['shop-order'] as const,
    lists: () => [...orderKeys.all, 'list'] as const,
    list: (filters: OrderFilterRequest, refreshTrigger?: number) =>
        [...orderKeys.lists(), filters, refreshTrigger] as const,
    details: () => [...orderKeys.all, 'detail'] as const,
    detail: (id: string) => [...orderKeys.details(), id] as const,
}

// Every transition changes the order itself, its list row and its history.
const INVALIDATES = [orderKeys.all] as const

export const useOrders = (filters: OrderFilterRequest, refreshTrigger?: number) =>
    useQuery({
        queryKey: orderKeys.list(filters, refreshTrigger),
        queryFn: () => orderService.searchOrders(filters),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
    })

export const useOrderDetail = (id: string | null) =>
    useQuery({
        queryKey: orderKeys.detail(id ?? ''),
        queryFn: () => orderService.fetchOrderDetail(id as string),
        enabled: !!id,
        refetchOnWindowFocus: false,
    })

export const useConfirmOrder = () =>
    useShopMutation(orderService.confirmOrder, 'shop.order.messages.confirmSuccess', INVALIDATES)

export const useConfirmOrderPayment = () =>
    useShopMutation(orderService.confirmOrderPayment, 'shop.order.messages.confirmPaymentSuccess', INVALIDATES)

export const useShipOrder = () =>
    useShopMutation(orderService.shipOrder, 'shop.order.messages.shipSuccess', INVALIDATES)

export const useCompleteOrder = () =>
    useShopMutation(orderService.completeOrder, 'shop.order.messages.completeSuccess', INVALIDATES)

export const useCancelOrder = () =>
    useShopMutation(orderService.cancelOrder, 'shop.order.messages.cancelSuccess', INVALIDATES)

export * from './useOrderFilters'
export * from './useOrderPage'
