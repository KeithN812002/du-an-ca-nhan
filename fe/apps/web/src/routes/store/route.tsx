import { Outlet, createFileRoute } from '@tanstack/react-router'
import { StoreLayout } from '@/pages/Store/shared/components/StoreLayout'

export const Route = createFileRoute('/store')({
    component: StoreRoute,
})

function StoreRoute() {
    return (
        <StoreLayout>
            <Outlet />
        </StoreLayout>
    )
}
