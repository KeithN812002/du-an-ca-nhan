import type { ReactNode } from 'react'
import { cn } from '@workspace/ui/lib/utils'

interface StoreContainerProps {
    children: ReactNode
    className?: string
}

export function StoreContainer({ children, className }: StoreContainerProps) {
    return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6', className)}>{children}</div>
}
