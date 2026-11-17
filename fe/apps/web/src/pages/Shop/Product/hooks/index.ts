import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useShopMutation } from '../../shared/hooks/useShopMutation'
import * as productService from '../services/productService'
import type { ProductFilterRequest } from '../types'

export const productKeys = {
    all: ['shop-product'] as const,
    lists: () => [...productKeys.all, 'list'] as const,
    list: (filters: ProductFilterRequest, refreshTrigger?: number) =>
        [...productKeys.lists(), filters, refreshTrigger] as const,
    details: () => [...productKeys.all, 'detail'] as const,
    detail: (id: string) => [...productKeys.details(), id] as const,
}

const INVALIDATES = [productKeys.all] as const

export const useProducts = (filters: ProductFilterRequest, refreshTrigger?: number) =>
    useQuery({
        queryKey: productKeys.list(filters, refreshTrigger),
        queryFn: () => productService.searchProducts(filters),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
    })

export const useProductDetail = (id: string | null) =>
    useQuery({
        queryKey: productKeys.detail(id ?? ''),
        queryFn: () => productService.fetchProductDetail(id as string),
        enabled: !!id,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
    })

export const useCreateProduct = () =>
    useShopMutation(productService.createProduct, 'shop.product.messages.createSuccess', INVALIDATES)

export const useUpdateProduct = () =>
    useShopMutation(productService.updateProduct, 'shop.product.messages.updateSuccess', INVALIDATES)

export const useDeleteProduct = () =>
    useShopMutation(productService.deleteProduct, 'shop.product.messages.deleteSuccess', INVALIDATES)

export * from './useProductFilters'
export * from './useProductPage'
