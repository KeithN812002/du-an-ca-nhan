import type { PaginatedResponse } from '@/types/api.types'
import { postId, postJson, searchPage } from '../../shared/api'
import type { CardSetFilterRequest, CardSetResponse, CardSetSaveRequest, CardSetUpdateRequest } from '../types'

const BASE = 'shop/card-set'

export const searchCardSets = (params: CardSetFilterRequest): Promise<PaginatedResponse<CardSetResponse>> =>
    searchPage<CardSetResponse>(`${BASE}/search`, params)

export const createCardSet = (data: CardSetSaveRequest): Promise<void> => postJson(`${BASE}/create`, data)

export const updateCardSet = (data: CardSetUpdateRequest): Promise<void> => postJson(`${BASE}/update`, data)

export const deleteCardSet = (id: string): Promise<void> => postId(`${BASE}/delete`, id)
