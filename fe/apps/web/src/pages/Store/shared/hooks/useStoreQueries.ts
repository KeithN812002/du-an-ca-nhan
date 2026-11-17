import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { storeKeys } from '../storeKeys'
import {
    fetchEnrollmentStatus,
    fetchLearnData,
    fetchMyCourses,
    fetchMyOrder,
    fetchPublicCardSets,
    fetchPublicCourse,
    fetchPublicProduct,
    searchMyOrders,
    searchPublicCourses,
    searchPublicProducts,
} from '../services/storeService'
import type { CourseSearchParams, MyOrderSearchParams, ProductSearchParams } from '../types'

// ---- Public ----

export const useCardSets = () =>
    useQuery({ queryKey: storeKeys.cardSets(), queryFn: fetchPublicCardSets, staleTime: 5 * 60_000 })

export const useStoreProducts = (params: ProductSearchParams) =>
    useQuery({
        queryKey: storeKeys.products(params),
        queryFn: () => searchPublicProducts(params),
        placeholderData: keepPreviousData,
    })

export const useStoreProduct = (id: string) =>
    useQuery({ queryKey: storeKeys.product(id), queryFn: () => fetchPublicProduct(id) })

export const useStoreCourses = (params: CourseSearchParams) =>
    useQuery({
        queryKey: storeKeys.courses(params),
        queryFn: () => searchPublicCourses(params),
        placeholderData: keepPreviousData,
    })

export const useStoreCourse = (idOrSlug: string) =>
    useQuery({ queryKey: storeKeys.course(idOrSlug), queryFn: () => fetchPublicCourse(idOrSlug) })

// ---- Customer (only fire once a session exists) ----

export const useMyOrders = (params: MyOrderSearchParams, enabled: boolean) =>
    useQuery({
        queryKey: storeKeys.orders(params),
        queryFn: () => searchMyOrders(params),
        enabled,
        placeholderData: keepPreviousData,
    })

export const useMyOrder = (id: string, enabled: boolean) =>
    useQuery({ queryKey: storeKeys.order(id), queryFn: () => fetchMyOrder(id), enabled })

export const useMyCourses = (enabled: boolean) =>
    useQuery({ queryKey: storeKeys.myCourses(), queryFn: fetchMyCourses, enabled })

export const useLearnData = (courseId: string, enabled: boolean) =>
    useQuery({
        queryKey: storeKeys.learn(courseId),
        queryFn: () => fetchLearnData(courseId),
        enabled,
        staleTime: 0,
        // 'Not enrolled' is rendered inline by the learn page, so skip the global toast/forbidden screen.
        meta: { skipGlobalError: true, skipForbiddenScreen: true },
    })

export const useEnrollmentStatus = (courseId: string | undefined, enabled: boolean) =>
    useQuery({
        queryKey: storeKeys.enrollment(courseId ?? ''),
        queryFn: () => fetchEnrollmentStatus(courseId as string),
        enabled: enabled && !!courseId,
    })
