import { createFileRoute } from '@tanstack/react-router'
import CourseListPage from '@/pages/Store/CourseList'
import { parseCourseSearch } from '@/pages/Store/CourseList/search'

export const Route = createFileRoute('/store/courses/')({
    validateSearch: parseCourseSearch,
    component: CourseListPage,
})
