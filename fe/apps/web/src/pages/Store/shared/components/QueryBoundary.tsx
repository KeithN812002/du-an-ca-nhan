import type { ReactNode } from 'react'
import { RefreshCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { Spinner } from '@workspace/ui/components/Spinner'

interface QueryBoundaryProps {
    isLoading: boolean
    isError: boolean
    onRetry: () => void
    children: ReactNode
}

/** Loading spinner / error state with a retry button; renders `children` once data is ready. */
export function QueryBoundary({ isLoading, isError, onRetry, children }: QueryBoundaryProps) {
    const { t } = useTranslation()

    if (isLoading) {
        return (
            <div className="flex min-h-[240px] items-center justify-center">
                <Spinner className="size-8" />
            </div>
        )
    }

    if (isError) {
        return (
            <EmptyState
                kind="error"
                className="min-h-[240px]"
                action={
                    <Button variant="outline" onPress={onRetry}>
                        <RefreshCcw />
                        {t('store.common.retry')}
                    </Button>
                }
            />
        )
    }

    return <>{children}</>
}
