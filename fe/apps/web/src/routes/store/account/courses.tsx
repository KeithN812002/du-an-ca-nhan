import { createFileRoute } from '@tanstack/react-router'
import MyCoursesPage from '@/pages/Store/MyCourses'

export const Route = createFileRoute('/store/account/courses')({
    component: MyCoursesPage,
})
