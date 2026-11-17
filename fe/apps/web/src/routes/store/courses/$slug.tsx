import { createFileRoute } from '@tanstack/react-router'
import CourseDetailPage from '@/pages/Store/CourseDetail'

export const Route = createFileRoute('/store/courses/$slug')({
    component: CourseDetailPage,
})
