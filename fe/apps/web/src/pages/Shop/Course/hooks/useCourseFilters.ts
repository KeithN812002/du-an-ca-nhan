import { DEFAULT_PAGE_SIZE } from '../../shared/api'
import { useShopListState } from '../../shared/hooks/useShopListState'
import type { CourseLevel, PublishStatus } from '../../shared/types'
import type { CourseFilterRequest } from '../types'

export interface CourseFilterForm {
    keyword: string
    level: CourseLevel[]
    status: PublishStatus[]
}

export const DEFAULT_COURSE_FILTERS: CourseFilterRequest = {
    pageNumber: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    keyword: '',
    level: [],
    status: [],
}

const DEFAULT_COURSE_FILTER_FORM: CourseFilterForm = { keyword: '', level: [], status: [] }

const toFilters = (form: CourseFilterForm): Partial<CourseFilterRequest> => ({
    keyword: form.keyword,
    level: form.level,
    status: form.status,
})

export const useCourseFilters = () =>
    useShopListState<CourseFilterRequest, CourseFilterForm>({
        defaultFilters: DEFAULT_COURSE_FILTERS,
        defaultFormValues: DEFAULT_COURSE_FILTER_FORM,
        toFilters,
    })
