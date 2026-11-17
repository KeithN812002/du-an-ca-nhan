import type { TFunction } from 'i18next'
import { Trash2 } from 'lucide-react'
import { confirm } from '@workspace/ui/components/ConfirmDialog'

/** Destructive delete confirmation; `onConfirm` runs when the user accepts. */
export const confirmDelete = (t: TFunction, description: string, onConfirm: () => Promise<unknown>) =>
    confirm({
        title: t('common.confirmDeleteTitle'),
        description,
        variant: 'destructive',
        action: {
            label: t('common.delete'),
            icon: <Trash2 className="size-4" />,
            onClick: async () => {
                await onConfirm()
            },
        },
    })
