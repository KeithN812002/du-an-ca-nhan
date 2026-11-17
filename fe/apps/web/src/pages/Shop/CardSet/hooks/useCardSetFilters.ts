import { DEFAULT_PAGE_SIZE } from '../../shared/api'
import { useShopListState } from '../../shared/hooks/useShopListState'
import type { BaseStatus } from '@/types/api.types'
import type { CardSetFilterRequest } from '../types'

export interface CardSetFilterForm {
    keyword: string
    status: BaseStatus[]
}

export const DEFAULT_CARD_SET_FILTERS: CardSetFilterRequest = {
    pageNumber: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    keyword: '',
    status: [],
}

const DEFAULT_CARD_SET_FILTER_FORM: CardSetFilterForm = { keyword: '', status: [] }

const toFilters = (form: CardSetFilterForm): Partial<CardSetFilterRequest> => ({
    keyword: form.keyword,
    status: form.status,
})

export const useCardSetFilters = () =>
    useShopListState<CardSetFilterRequest, CardSetFilterForm>({
        defaultFilters: DEFAULT_CARD_SET_FILTERS,
        defaultFormValues: DEFAULT_CARD_SET_FILTER_FORM,
        toFilters,
    })
