import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ParseKeys } from 'i18next'
import { Badge } from '@workspace/ui/components/Badge'
import { cn } from '@workspace/ui/lib/utils'
import { enumLabelKey } from '../options'
import type { ShopEnumName } from '../types'

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const TONE_CLASS: Record<BadgeTone, string> = {
    success:
        'border-green-500/30 bg-green-50 text-green-600 dark:border-green-400/30 dark:bg-green-950/40 dark:text-green-400',
    warning:
        'border-amber-500/30 bg-amber-50 text-amber-600 dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-400',
    danger: 'border-red-500/30 bg-red-50 text-red-600 dark:border-red-400/30 dark:bg-red-950/40 dark:text-red-400',
    info: 'border-sky-500/30 bg-sky-50 text-sky-600 dark:border-sky-400/30 dark:bg-sky-950/40 dark:text-sky-400',
    neutral:
        'border-slate-300 bg-slate-50 text-slate-500 dark:border-slate-500/30 dark:bg-slate-950/40 dark:text-slate-400',
}

/** Tone per enum value; anything not listed renders neutral. */
const VALUE_TONES: Partial<Record<ShopEnumName, Record<string, BadgeTone>>> = {
    publishStatus: { DRAFT: 'neutral', PUBLISHED: 'success', HIDDEN: 'warning' },
    orderStatus: { PENDING: 'warning', CONFIRMED: 'info', SHIPPING: 'info', COMPLETED: 'success', CANCELLED: 'danger' },
    paymentStatus: { UNPAID: 'warning', PAID: 'success' },
    enrollmentStatus: { ACTIVE: 'success', REVOKED: 'danger' },
}

interface ShopBadgeProps {
    enumName: ShopEnumName
    value?: string | null
    className?: string
}

/** Translated, colour-coded badge for any shop enum value. */
export const ShopBadge = memo(({ enumName, value, className }: ShopBadgeProps) => {
    const { t } = useTranslation()
    if (!value) return null
    const tone = VALUE_TONES[enumName]?.[value] ?? 'neutral'
    return (
        <Badge variant="outline" className={cn('font-semibold', TONE_CLASS[tone], className)}>
            {t(enumLabelKey(enumName, value) as ParseKeys)}
        </Badge>
    )
})
ShopBadge.displayName = 'ShopBadge'

/** Active/inactive badge for the card set status (core status enum, not a shop enum). */
export const ActiveBadge = memo(({ isActive }: { isActive: boolean }) => {
    const { t } = useTranslation()
    return (
        <Badge variant="outline" className={cn('font-semibold', TONE_CLASS[isActive ? 'success' : 'neutral'])}>
            {isActive ? t('common.active') : t('common.inactive')}
        </Badge>
    )
})
ActiveBadge.displayName = 'ActiveBadge'
