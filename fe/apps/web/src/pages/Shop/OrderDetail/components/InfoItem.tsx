import type { ReactNode } from 'react'

interface InfoItemProps {
    label: string
    children?: ReactNode
}

/** One read-only label/value pair; the label sits above the value (`dl` child). */
export const InfoItem = ({ label, children }: InfoItemProps) => (
    <div className="flex min-w-0 flex-col gap-1">
        <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
        <dd className="break-words text-sm font-medium">{children || '-'}</dd>
    </div>
)
