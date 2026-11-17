import { DEFAULT_PAGE_SIZE } from '../../shared/api'
import { useShopListState } from '../../shared/hooks/useShopListState'
import type { EnrollmentStatus } from '../../shared/types'
import type { EnrollmentFilterRequest } from '../types'

export interface EnrollmentFilterForm {
    keyword: string
    courseId: string
    status: EnrollmentStatus[]
}

export const DEFAULT_ENROLLMENT_FILTERS: EnrollmentFilterRequest = {
    pageNumber: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    keyword: '',
    courseId: '',
    status: [],
}

const DEFAULT_ENROLLMENT_FILTER_FORM: EnrollmentFilterForm = { keyword: '', courseId: '', status: [] }

// A cleared single select emits null, hence the `||` fallback.
const toFilters = (form: EnrollmentFilterForm): Partial<EnrollmentFilterRequest> => ({
    keyword: form.keyword,
    courseId: form.courseId || '',
    status: form.status,
})

export const useEnrollmentFilters = () =>
    useShopListState<EnrollmentFilterRequest, EnrollmentFilterForm>({
        defaultFilters: DEFAULT_ENROLLMENT_FILTERS,
        defaultFormValues: DEFAULT_ENROLLMENT_FILTER_FORM,
        toFilters,
    })
