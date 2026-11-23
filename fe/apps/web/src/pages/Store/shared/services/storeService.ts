import type { AxiosRequestConfig } from 'axios'
import { request } from '@/lib/axios'
import { cleanParams, toPaginated } from '@/utils/api.utils'
import type { ApiResponse, PaginatedResponse } from '@/types/api.types'
import { COURSE_PAGE_SIZE, ORDER_PAGE_SIZE, PRODUCT_PAGE_SIZE } from '../constants'
import type {
    CheckoutRequest,
    CourseSearchParams,
    EnrollmentStatus,
    LearnData,
    MyCourse,
    MyOrder,
    MyOrderSearchParams,
    ProductSearchParams,
    StoreCardSet,
    StoreCourse,
    StoreChatRequest,
    StoreCourseDetail,
    StoreOrderDetail,
    StoreProduct,
    StoreProductDetail,
} from '../types'

type PagePayload<T> = Parameters<typeof toPaginated<T>>[0]

// Spring binds repeated params (`rarity=A&rarity=B`) to List<T>; axios' default `rarity[]=A`
// would be ignored, so arrays are serialised without the bracket index.
const arrayParams: Pick<AxiosRequestConfig, 'paramsSerializer'> = { paramsSerializer: { indexes: null } }

const searchConfig = (params: object): AxiosRequestConfig => ({
    params: cleanParams(params as Record<string, unknown>),
    ...arrayParams,
})

// ---- Public: /shop/public/** (no token required) ----

export const fetchPublicCardSets = async (): Promise<StoreCardSet[]> => {
    const res: ApiResponse<StoreCardSet[]> = await request.get('shop/public/card-set/list')
    return res.data ?? []
}

export const searchPublicProducts = async (params: ProductSearchParams): Promise<PaginatedResponse<StoreProduct>> => {
    const pageSize = params.pageSize ?? PRODUCT_PAGE_SIZE
    const res: ApiResponse<PagePayload<StoreProduct>> = await request.get(
        'shop/public/product/search',
        searchConfig({ ...params, pageSize }),
    )
    return toPaginated(res.data, pageSize)
}

export const fetchPublicProduct = async (id: string): Promise<StoreProductDetail | undefined> => {
    const res: ApiResponse<StoreProductDetail> = await request.get(`shop/public/product/${encodeURIComponent(id)}`)
    return res.data ?? undefined
}

export const searchPublicCourses = async (params: CourseSearchParams): Promise<PaginatedResponse<StoreCourse>> => {
    const pageSize = params.pageSize ?? COURSE_PAGE_SIZE
    const res: ApiResponse<PagePayload<StoreCourse>> = await request.get(
        'shop/public/course/search',
        searchConfig({ ...params, pageSize }),
    )
    return toPaginated(res.data, pageSize)
}

export const fetchPublicCourse = async (idOrSlug: string): Promise<StoreCourseDetail | undefined> => {
    const res: ApiResponse<StoreCourseDetail> = await request.get(`shop/public/course/${encodeURIComponent(idOrSlug)}`)
    return res.data ?? undefined
}

export const sendStoreChat = async (data: StoreChatRequest): Promise<string> => {
    const res: ApiResponse<{ reply: string }> = await request.post('shop/public/chat', data)
    return res.data?.reply ?? ''
}

// ---- Customer: /shop/my/** (token attached by the shared axios instance) ----

export const createOrder = async (data: CheckoutRequest): Promise<StoreOrderDetail> => {
    const res: ApiResponse<StoreOrderDetail> = await request.post('shop/my/order/create', data)
    return res.data
}

export const searchMyOrders = async (params: MyOrderSearchParams): Promise<PaginatedResponse<MyOrder>> => {
    const pageSize = params.pageSize ?? ORDER_PAGE_SIZE
    const res: ApiResponse<PagePayload<MyOrder>> = await request.get(
        'shop/my/order/search',
        searchConfig({ ...params, pageSize }),
    )
    return toPaginated(res.data, pageSize)
}

export const fetchMyOrder = async (id: string): Promise<StoreOrderDetail | undefined> => {
    const res: ApiResponse<StoreOrderDetail> = await request.get(`shop/my/order/${encodeURIComponent(id)}`)
    return res.data ?? undefined
}

export const cancelMyOrder = async (id: string): Promise<void> => {
    await request.post('shop/my/order/cancel', { id })
}

export const fetchMyCourses = async (): Promise<MyCourse[]> => {
    const res: ApiResponse<MyCourse[]> = await request.get('shop/my/course/list')
    return res.data ?? []
}

export const fetchLearnData = async (courseId: string): Promise<LearnData | undefined> => {
    const res: ApiResponse<LearnData> = await request.get(`shop/my/course/${encodeURIComponent(courseId)}/learn`)
    return res.data ?? undefined
}

export const setLessonCompleted = async (lessonId: string, completed: boolean): Promise<void> => {
    await request.post('shop/my/lesson/complete', { lessonId, completed })
}

export const enrollFreeCourse = async (courseId: string): Promise<void> => {
    await request.post('shop/my/course/enroll-free', { id: courseId })
}

export const fetchEnrollmentStatus = async (courseId: string): Promise<EnrollmentStatus> => {
    const res: ApiResponse<EnrollmentStatus> = await request.get(
        `shop/my/course/${encodeURIComponent(courseId)}/status`,
    )
    return res.data ?? { enrolled: false }
}
