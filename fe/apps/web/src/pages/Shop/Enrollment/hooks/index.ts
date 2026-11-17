import { keepPreviousData, useQuery } from '@tanstack/react-query'
import * as enrollmentService from '../services/enrollmentService'
import type { EnrollmentFilterRequest } from '../types'

export const enrollmentKeys = {
    all: ['shop-enrollment'] as const,
    lists: () => [...enrollmentKeys.all, 'list'] as const,
    list: (filters: EnrollmentFilterRequest, refreshTrigger?: number) =>
        [...enrollmentKeys.lists(), filters, refreshTrigger] as const,
}

export const useEnrollments = (filters: EnrollmentFilterRequest, refreshTrigger?: number) =>
    useQuery({
        queryKey: enrollmentKeys.list(filters, refreshTrigger),
        queryFn: () => enrollmentService.searchEnrollments(filters),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
    })

export * from './useEnrollmentFilters'
export * from './useEnrollmentPage'
