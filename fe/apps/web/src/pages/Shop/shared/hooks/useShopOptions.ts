import { useQuery } from '@tanstack/react-query'
import { fetchOptions, searchPage } from '../api'
import type { ShopOption } from '../types'

export const shopOptionKeys = {
    all: ['shop-options'] as const,
    cardSets: () => [...shopOptionKeys.all, 'card-sets'] as const,
    courses: () => [...shopOptionKeys.all, 'courses'] as const,
}

const OPTION_STALE_TIME = 60_000
const COURSE_OPTION_LIMIT = 200

interface CourseOptionRow {
    id: string
    code: string
    title: string
}

/** Card sets for dropdowns (GET shop/card-set/options). */
export const useCardSetOptions = (enabled = true) =>
    useQuery({
        queryKey: shopOptionKeys.cardSets(),
        queryFn: () => fetchOptions('shop/card-set/options'),
        enabled,
        staleTime: OPTION_STALE_TIME,
    })

/** The API has no course options endpoint, so a bounded search feeds the dropdown. */
export const useCourseOptions = (enabled = true) =>
    useQuery({
        queryKey: shopOptionKeys.courses(),
        queryFn: async (): Promise<ShopOption[]> => {
            const page = await searchPage<CourseOptionRow>('shop/course/search', {
                pageNumber: 1,
                pageSize: COURSE_OPTION_LIMIT,
                fieldName: 'title',
                sortType: 'ASC',
            })
            return page.items.map(course => ({ id: course.id, name: `${course.code} - ${course.title}` }))
        },
        enabled,
        staleTime: OPTION_STALE_TIME,
    })
