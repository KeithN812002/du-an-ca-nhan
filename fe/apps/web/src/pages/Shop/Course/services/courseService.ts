import type { PaginatedResponse } from '@/types/api.types'
import { fetchById, postId, postJson, searchPage } from '../../shared/api'
import type {
    CourseDetailResponse,
    CourseFilterRequest,
    CourseResponse,
    CourseSaveRequest,
    CourseUpdateRequest,
} from '../types'

const BASE = 'shop/course'

export const searchCourses = (params: CourseFilterRequest): Promise<PaginatedResponse<CourseResponse>> =>
    searchPage<CourseResponse>(`${BASE}/search`, params)

export const fetchCourseDetail = (id: string): Promise<CourseDetailResponse | undefined> =>
    fetchById<CourseDetailResponse>(BASE, id)

export const createCourse = (data: CourseSaveRequest): Promise<void> => postJson(`${BASE}/create`, data)

export const updateCourse = (data: CourseUpdateRequest): Promise<void> => postJson(`${BASE}/update`, data)

export const deleteCourse = (id: string): Promise<void> => postId(`${BASE}/delete`, id)
