import { useCallback, useMemo } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useStoreCourses } from '../../shared/hooks/useStoreQueries'
import { toCourseParams, type CourseSearch } from '../search'

const ROUTE_ID = '/store/courses/'

export function useCourseListPage() {
    const { t } = useTranslation()
    const search = useSearch({ from: ROUTE_ID })
    const navigate = useNavigate({ from: ROUTE_ID })
    const params = useMemo(() => toCourseParams(search), [search])
    const courses = useStoreCourses(params)

    const updateSearch = useCallback(
        (patch: Partial<CourseSearch>) => {
            void navigate({ search: prev => ({ ...prev, ...patch, page: undefined }) })
        },
        [navigate],
    )

    const setPage = useCallback(
        (page: number) => {
            void navigate({ search: prev => ({ ...prev, page: page > 1 ? page : undefined }) })
        },
        [navigate],
    )

    const resetFilters = useCallback(() => {
        void navigate({ search: {} })
    }, [navigate])

    return {
        t,
        search,
        courses,
        hasActiveFilter: !!(search.level || search.free),
        updateSearch,
        setPage,
        resetFilters,
    }
}
