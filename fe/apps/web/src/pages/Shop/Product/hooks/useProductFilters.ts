import { DEFAULT_PAGE_SIZE } from '../../shared/api'
import { useShopListState } from '../../shared/hooks/useShopListState'
import type { CardRarity, ProductType, PublishStatus } from '../../shared/types'
import type { ProductFilterRequest } from '../types'

export interface ProductFilterForm {
    keyword: string
    productType: ProductType | ''
    cardSetId: string
    rarity: CardRarity[]
    status: PublishStatus[]
}

export const DEFAULT_PRODUCT_FILTERS: ProductFilterRequest = {
    pageNumber: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    keyword: '',
    productType: undefined,
    cardSetId: '',
    rarity: [],
    status: [],
}

const DEFAULT_PRODUCT_FILTER_FORM: ProductFilterForm = {
    keyword: '',
    productType: '',
    cardSetId: '',
    rarity: [],
    status: [],
}

// A cleared single select emits null, so every optional value falls back with `||`.
const toFilters = (form: ProductFilterForm): Partial<ProductFilterRequest> => ({
    keyword: form.keyword,
    productType: form.productType || undefined,
    cardSetId: form.cardSetId || '',
    rarity: form.rarity,
    status: form.status,
})

export const useProductFilters = () =>
    useShopListState<ProductFilterRequest, ProductFilterForm>({
        defaultFilters: DEFAULT_PRODUCT_FILTERS,
        defaultFormValues: DEFAULT_PRODUCT_FILTER_FORM,
        toFilters,
    })
