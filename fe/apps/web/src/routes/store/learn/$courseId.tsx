import { createFileRoute } from '@tanstack/react-router'
import LearnPage from '@/pages/Store/Learn'
import { parseLearnSearch } from '@/pages/Store/Learn/search'

export const Route = createFileRoute('/store/learn/$courseId')({
    validateSearch: parseLearnSearch,
    component: LearnPage,
})
