import type { PaginatedResponse } from '@/types/api.types'
import { fetchById, postId, postJson, searchPage } from '../../shared/api'
import type {
    ProductDetailResponse,
    ProductFilterRequest,
    ProductResponse,
    ProductSaveRequest,
    ProductUpdateRequest,
} from '../types'

const BASE = 'shop/product'

export const searchProducts = (params: ProductFilterRequest): Promise<PaginatedResponse<ProductResponse>> =>
    searchPage<ProductResponse>(`${BASE}/search`, params)

export const fetchProductDetail = (id: string): Promise<ProductDetailResponse | undefined> =>
    fetchById<ProductDetailResponse>(BASE, id)

export const createProduct = (data: ProductSaveRequest): Promise<void> => postJson(`${BASE}/create`, data)

export const updateProduct = (data: ProductUpdateRequest): Promise<void> => postJson(`${BASE}/update`, data)

export const deleteProduct = (id: string): Promise<void> => postId(`${BASE}/delete`, id)
