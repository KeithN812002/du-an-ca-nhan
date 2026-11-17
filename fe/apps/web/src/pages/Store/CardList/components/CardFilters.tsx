import { memo, useState, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { Checkbox, CheckboxGroup } from '@workspace/ui/components/Checkbox'
import { BsSelect } from '@workspace/ui/components/Select'
import { Input } from '@workspace/ui/components/Textfield'
import { CARD_LANGUAGES, CARD_RARITIES, PRODUCT_TYPES, SINGLE_CARD_CONDITIONS } from '../../shared/constants'
import type { StoreCardSet } from '../../shared/types'
import type { CardSearch } from '../search'

interface CardFiltersProps {
    search: CardSearch
    cardSets: StoreCardSet[]
    hasActiveFilter: boolean
    onChange: (patch: Partial<CardSearch>) => void
    onReset: () => void
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
    return (
        <fieldset className="space-y-2">
            <legend className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {title}
            </legend>
            {children}
        </fieldset>
    )
}

interface CheckboxFilterProps<T extends string> {
    title: string
    values: readonly T[]
    selected: T[] | undefined
    getLabel: (value: T) => string
    onChange: (next: T[] | undefined) => void
}

function CheckboxFilter<T extends string>({ title, values, selected, getLabel, onChange }: CheckboxFilterProps<T>) {
    return (
        <FilterGroup title={title}>
            <CheckboxGroup
                aria-label={title}
                value={selected ?? []}
                onChange={next => onChange(next.length > 0 ? (next as T[]) : undefined)}
            >
                {values.map(value => (
                    <Checkbox key={value} value={value}>
                        {getLabel(value)}
                    </Checkbox>
                ))}
            </CheckboxGroup>
        </FilterGroup>
    )
}

function PriceRangeFilter({
    min,
    max,
    onApply,
}: {
    min?: number
    max?: number
    onApply: (patch: Pick<CardSearch, 'min' | 'max'>) => void
}) {
    const { t } = useTranslation()
    const [from, setFrom] = useState(min?.toString() ?? '')
    const [to, setTo] = useState(max?.toString() ?? '')

    const toNumber = (value: string): number | undefined => {
        const parsed = Number(value)
        return value.trim() !== '' && Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
    }

    return (
        <FilterGroup title={t('store.filters.price')}>
            <div className="flex items-center gap-2">
                <Input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    aria-label={t('store.filters.priceFrom')}
                    placeholder={t('store.filters.priceFrom')}
                    value={from}
                    onChange={event => setFrom(event.target.value)}
                />
                <span className="text-muted-foreground">–</span>
                <Input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    aria-label={t('store.filters.priceTo')}
                    placeholder={t('store.filters.priceTo')}
                    value={to}
                    onChange={event => setTo(event.target.value)}
                />
            </div>
            <Button variant="outline" size="sm" onPress={() => onApply({ min: toNumber(from), max: toNumber(to) })}>
                {t('store.filters.applyPrice')}
            </Button>
        </FilterGroup>
    )
}

export const CardFilters = memo(({ search, cardSets, hasActiveFilter, onChange, onReset }: CardFiltersProps) => {
    const { t } = useTranslation()

    return (
        <div className="space-y-5 rounded-xl border bg-background-secondary p-4">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold">{t('store.filters.title')}</h2>
                {hasActiveFilter && (
                    <Button variant="ghost" size="sm" onPress={onReset}>
                        <RotateCcw />
                        {t('store.filters.reset')}
                    </Button>
                )}
            </div>

            <FilterGroup title={t('store.filters.type')}>
                <BsSelect
                    aria-label={t('store.filters.type')}
                    skipTranslation
                    isClearable
                    placeholder={t('store.filters.allTypes')}
                    options={PRODUCT_TYPES.map(type => ({ id: type, name: t(`store.productType.${type}`) }))}
                    selectedValue={search.type ?? null}
                    onChange={value => onChange({ type: PRODUCT_TYPES.find(type => type === value) })}
                />
            </FilterGroup>

            <FilterGroup title={t('store.filters.set')}>
                <BsSelect
                    aria-label={t('store.filters.set')}
                    skipTranslation
                    isClearable
                    isSearchable
                    placeholder={t('store.filters.allSets')}
                    options={cardSets.map(set => ({ id: set.id, name: set.name }))}
                    selectedValue={search.set ?? null}
                    onChange={value => onChange({ set: value ? String(value) : undefined })}
                />
            </FilterGroup>

            <CheckboxFilter
                title={t('store.filters.rarity')}
                values={CARD_RARITIES}
                selected={search.rarity}
                getLabel={value => t(`store.rarity.${value}`)}
                onChange={rarity => onChange({ rarity })}
            />

            <CheckboxFilter
                title={t('store.filters.condition')}
                values={SINGLE_CARD_CONDITIONS}
                selected={search.condition}
                getLabel={value => t(`store.condition.${value}`)}
                onChange={condition => onChange({ condition })}
            />

            <CheckboxFilter
                title={t('store.filters.language')}
                values={CARD_LANGUAGES}
                selected={search.lang}
                getLabel={value => t(`store.language.${value}`)}
                onChange={lang => onChange({ lang })}
            />

            <PriceRangeFilter
                key={`${search.min ?? ''}-${search.max ?? ''}`}
                min={search.min}
                max={search.max}
                onApply={onChange}
            />

            <Checkbox isSelected={!!search.stock} onChange={checked => onChange({ stock: checked ? true : undefined })}>
                {t('store.filters.inStockOnly')}
            </Checkbox>
        </div>
    )
})

CardFilters.displayName = 'CardFilters'
