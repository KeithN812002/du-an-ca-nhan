import { COURSE_LEVELS, COURSE_PAGE_SIZE } from '../shared/constants'
import type { CourseLevel, CourseSearchParams } from '../shared/types'
import { pickEnumArray, pickPage, pickTrue } from '../shared/utils/search-params'

export interface CourseSearch {
    level?: CourseLevel[]
    free?: true
    page?: number
}

export const parseCourseSearch = (raw: Record<string, unknown>): CourseSearch => ({
    level: pickEnumArray(raw.level, COURSE_LEVELS),
    free: pickTrue(raw.free),
    page: pickPage(raw.page),
})

export const toCourseParams = (search: CourseSearch): CourseSearchParams => ({
    level: search.level,
    free: search.free,
    pageNumber: search.page ?? 1,
    pageSize: COURSE_PAGE_SIZE,
})
