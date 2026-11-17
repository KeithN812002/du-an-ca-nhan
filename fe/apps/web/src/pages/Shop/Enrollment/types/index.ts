import type { PagingBase } from '@/types/api.types'
import type { EnrollmentStatus } from '../../shared/types'

export interface EnrollmentFilterRequest extends PagingBase {
    keyword?: string
    courseId?: string
    status?: EnrollmentStatus[]
}

export interface EnrollmentResponse {
    id: string
    courseId: string
    courseTitle: string
    username: string
    orderCode?: string | null
    status: EnrollmentStatus
    enrolledAt: string
    progressPercent: number
}
