import { createFileRoute } from '@tanstack/react-router'
import HomePage from '@/pages/Store/Home'

export const Route = createFileRoute('/store/')({
    component: HomePage,
})
