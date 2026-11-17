import type { CourseSearchParams, MyOrderSearchParams, ProductSearchParams } from './types'

export const storeKeys = {
    all: ['store'] as const,

    // public
    cardSets: () => [...storeKeys.all, 'card-sets'] as const,
    products: (params: ProductSearchParams) => [...storeKeys.all, 'products', params] as const,
    product: (id: string) => [...storeKeys.all, 'product', id] as const,
    courses: (params: CourseSearchParams) => [...storeKeys.all, 'courses', params] as const,
    course: (idOrSlug: string) => [...storeKeys.all, 'course', idOrSlug] as const,

    // customer — dropped wholesale on logout
    my: () => [...storeKeys.all, 'my'] as const,
    orders: (params: MyOrderSearchParams) => [...storeKeys.my(), 'orders', params] as const,
    order: (id: string) => [...storeKeys.my(), 'order', id] as const,
    myCourses: () => [...storeKeys.my(), 'courses'] as const,
    learn: (courseId: string) => [...storeKeys.my(), 'learn', courseId] as const,
    enrollment: (courseId: string) => [...storeKeys.my(), 'enrollment', courseId] as const,
}
