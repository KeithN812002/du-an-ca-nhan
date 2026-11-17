import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useShopMutation } from '../../shared/hooks/useShopMutation'
import { shopOptionKeys } from '../../shared/hooks/useShopOptions'
import * as courseService from '../services/courseService'
import type { CourseFilterRequest } from '../types'

export const courseKeys = {
    all: ['shop-course'] as const,
    lists: () => [...courseKeys.all, 'list'] as const,
    list: (filters: CourseFilterRequest, refreshTrigger?: number) =>
        [...courseKeys.lists(), filters, refreshTrigger] as const,
    details: () => [...courseKeys.all, 'detail'] as const,
    detail: (id: string) => [...courseKeys.details(), id] as const,
}

// A course change also changes the dropdown shared with the enrollment screen.
const INVALIDATES = [courseKeys.all, shopOptionKeys.courses()] as const

export const useCourses = (filters: CourseFilterRequest, refreshTrigger?: number) =>
    useQuery({
        queryKey: courseKeys.list(filters, refreshTrigger),
        queryFn: () => courseService.searchCourses(filters),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
    })

export const useCourseDetail = (id: string | null) =>
    useQuery({
        queryKey: courseKeys.detail(id ?? ''),
        queryFn: () => courseService.fetchCourseDetail(id as string),
        enabled: !!id,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
    })

export const useCreateCourse = () =>
    useShopMutation(courseService.createCourse, 'shop.course.messages.createSuccess', INVALIDATES)

export const useUpdateCourse = () =>
    useShopMutation(courseService.updateCourse, 'shop.course.messages.updateSuccess', INVALIDATES)

export const useDeleteCourse = () =>
    useShopMutation(courseService.deleteCourse, 'shop.course.messages.deleteSuccess', INVALIDATES)

export * from './useCourseFilters'
export * from './useCoursePage'
