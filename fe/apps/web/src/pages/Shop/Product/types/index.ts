import type { BaseAuditableResponse, PagingBase } from '@/types/api.types'
import type { CardCondition, CardLanguage, CardRarity, ProductType, PublishStatus, SealedType } from '../../shared/types'

export interface ProductFilterRequest extends PagingBase {
    keyword?: string
    productType?: ProductType
    cardSetId?: string
    rarity?: CardRarity[]
    status?: PublishStatus[]
}

export interface ProductResponse extends BaseAuditableResponse {
    id: string
    code: string
    productType: ProductType
    cardSetId?: string | null
    cardSetName?: string | null
    name: string
    cardNumber?: string | null
    rarity?: CardRarity | null
    sealedType?: SealedType | null
    imageUrl?: string | null
    isFeatured: boolean
    status: PublishStatus
    minPrice?: number | null
    totalStock?: number | null
}

export interface SkuResponse {
    id: string
    cardCondition: CardCondition
    language: CardLanguage
    price: number
    stockQty: number
}

export interface ProductDetailResponse extends ProductResponse {
    description?: string | null
    skus: SkuResponse[]
}

export interface SkuRequest {
    id?: string
    cardCondition: CardCondition
    language: CardLanguage
    price: number
    stockQty: number
}

export interface ProductSaveRequest {
    productType: ProductType
    cardSetId?: string
    name: string
    cardNumber?: string
    rarity?: CardRarity
    sealedType?: SealedType
    imageUrl?: string
    description?: string
    isFeatured: boolean
    status: PublishStatus
    skus: SkuRequest[]
}

export interface ProductUpdateRequest extends ProductSaveRequest {
    id: string
}

export * from './form'
