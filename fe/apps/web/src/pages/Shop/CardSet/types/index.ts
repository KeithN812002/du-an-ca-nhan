import type { BaseAuditableResponse, BaseStatus, PagingBase } from '@/types/api.types'

export interface CardSetFilterRequest extends PagingBase {
    keyword?: string
    status?: BaseStatus[]
}

export interface CardSetResponse extends BaseAuditableResponse {
    id: string
    code: string
    name: string
    series?: string | null
    releaseDate?: string | null
    logoUrl?: string | null
    status: BaseStatus
    productCount: number
}

export interface CardSetSaveRequest {
    code: string
    name: string
    series?: string
    releaseDate?: string
    logoUrl?: string
    status: BaseStatus
}

export interface CardSetUpdateRequest extends CardSetSaveRequest {
    id: string
}

export * from './form'
