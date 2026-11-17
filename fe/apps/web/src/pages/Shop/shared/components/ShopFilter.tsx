import type { ReactNode } from 'react'
import { useFormContext, type FieldValues } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FilterBar } from '@workspace/ui/components/DataTable'

interface ShopFilterProps<V extends FieldValues> {
    onSearch: (form: V) => void
    onReset: () => void
    children: ReactNode
}

/** Search card of a list screen. Mount inside the screen's filter `FormProvider`. */
export function ShopFilter<V extends FieldValues>({ onSearch, onReset, children }: ShopFilterProps<V>) {
    const { t } = useTranslation()
    const { handleSubmit } = useFormContext<V>()

    return (
        <FilterBar onSubmit={handleSubmit(onSearch)} onReset={onReset} t={t}>
            {children}
        </FilterBar>
    )
}
