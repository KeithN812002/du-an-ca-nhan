import { request } from '@/lib/axios'
import { cleanParams, toPaginated } from '@/utils/api.utils'
import type { ApiResponse, BasePaginationResponse, PagingBase, PaginatedResponse } from '@/types/api.types'
import type { ShopOption } from './types'

export const DEFAULT_PAGE_SIZE = 20

interface ShopPageResult<T> extends BasePaginationResponse {
    items?: T[]
}

/** Repeated keys (`status=A&status=B`) so Spring binds `List<>` filters without bracket suffixes. */
const PARAMS_SERIALIZER = { indexes: null } as const

/** GET {path} with a paged filter -> normalised page. */
export const searchPage = async <T>(path: string, params: PagingBase): Promise<PaginatedResponse<T>> => {
    const res: ApiResponse<ShopPageResult<T> | null> = await request.get(path, {
        params: cleanParams({ ...params }),
        paramsSerializer: PARAMS_SERIALIZER,
    })
    return toPaginated(res.data, params.pageSize ?? DEFAULT_PAGE_SIZE)
}

export const fetchById = async <T>(path: string, id: string): Promise<T | undefined> => {
    const res: ApiResponse<T | null> = await request.get(`${path}/${encodeURIComponent(id)}`)
    return res.data ?? undefined
}

export const postJson = async (path: string, body: object): Promise<void> => {
    await request.post(path, body)
}

export const postId = (path: string, id: string): Promise<void> => postJson(path, { id })

interface OptionDto {
    code: string
    name: string
}

/** GET {path} -> [{ code: id, name }] mapped to dropdown options. */
export const fetchOptions = async (path: string): Promise<ShopOption[]> => {
    const res: ApiResponse<OptionDto[] | null> = await request.get(path)
    return (res.data ?? []).map(option => ({ id: option.code, name: option.name }))
}
