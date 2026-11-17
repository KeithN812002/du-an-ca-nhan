import type { BaseAuditableResponse, PagingBase } from '@/types/api.types'
import type { CourseLevel, LessonType, PublishStatus } from '../../shared/types'

export interface CourseFilterRequest extends PagingBase {
    keyword?: string
    level?: CourseLevel[]
    status?: PublishStatus[]
}

export interface CourseResponse extends BaseAuditableResponse {
    id: string
    code: string
    title: string
    slug: string
    level: CourseLevel
    price: number
    listPrice?: number | null
    thumbnailUrl?: string | null
    instructorName?: string | null
    isFeatured: boolean
    status: PublishStatus
    lessonCount: number
    totalMinutes: number
    enrollmentCount: number
}

export interface LessonResponse {
    id: string
    title: string
    lessonType: LessonType
    videoUrl?: string | null
    content?: string | null
    durationMinutes: number
    isPreview: boolean
}

export interface SectionResponse {
    id: string
    title: string
    lessons: LessonResponse[]
}

export interface CourseDetailResponse extends CourseResponse {
    summary?: string | null
    description?: string | null
    sections: SectionResponse[]
}

export interface LessonRequest {
    id?: string
    title: string
    lessonType: LessonType
    videoUrl?: string
    content?: string
    durationMinutes: number
    isPreview: boolean
}

export interface SectionRequest {
    id?: string
    title: string
    lessons: LessonRequest[]
}

/** Array order of `sections` and `lessons` is the sort order. */
export interface CourseSaveRequest {
    title: string
    slug: string
    summary?: string
    description?: string
    level: CourseLevel
    price: number
    listPrice?: number
    thumbnailUrl?: string
    instructorName?: string
    isFeatured: boolean
    status: PublishStatus
    sections: SectionRequest[]
}

export interface CourseUpdateRequest extends CourseSaveRequest {
    id: string
}

export * from './form'
