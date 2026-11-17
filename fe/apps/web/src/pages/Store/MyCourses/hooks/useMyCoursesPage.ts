import { useTranslation } from 'react-i18next'
import { useMyCourses } from '../../shared/hooks/useStoreQueries'
import { useStoreSession } from '../../shared/hooks/useStoreSession'

export function useMyCoursesPage() {
    const { t } = useTranslation()
    const { isLoggedIn } = useStoreSession()
    const courses = useMyCourses(isLoggedIn)

    return { t, isLoggedIn, courses }
}
