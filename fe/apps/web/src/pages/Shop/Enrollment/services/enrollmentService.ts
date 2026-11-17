import type { PaginatedResponse } from '@/types/api.types'
import { searchPage } from '../../shared/api'
import type { EnrollmentFilterRequest, EnrollmentResponse } from '../types'

export const searchEnrollments = (params: EnrollmentFilterRequest): Promise<PaginatedResponse<EnrollmentResponse>> =>
    searchPage<EnrollmentResponse>('shop/enrollment/search', params)
