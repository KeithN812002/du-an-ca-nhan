import { useTranslation } from 'react-i18next'
import { FEATURED_COURSE_COUNT, FEATURED_PRODUCT_COUNT } from '../../shared/constants'
import { useStoreCourses, useStoreProducts } from '../../shared/hooks/useStoreQueries'
import type { CourseSearchParams, ProductSearchParams } from '../../shared/types'

// Module-level so the query keys stay referentially stable between renders.
const FEATURED_PRODUCTS: ProductSearchParams = { featured: true, pageSize: FEATURED_PRODUCT_COUNT }
const FEATURED_COURSES: CourseSearchParams = { featured: true, pageSize: FEATURED_COURSE_COUNT }

export function useHomePage() {
    const { t } = useTranslation()
    const products = useStoreProducts(FEATURED_PRODUCTS)
    const courses = useStoreCourses(FEATURED_COURSES)

    return { t, products, courses }
}
