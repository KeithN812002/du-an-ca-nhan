import type { ReactNode } from 'react'

interface SectionHeaderProps {
    title: string
    action?: ReactNode
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
    return (
        <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
            {action}
        </div>
    )
}
