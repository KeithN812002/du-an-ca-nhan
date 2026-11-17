import { memo } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Button } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { Pagination } from '@workspace/ui/components/Pagination'
import { BsSelect } from '@workspace/ui/components/Select'
import { cn } from '@workspace/ui/lib/utils'
import { ProductCard } from '../shared/components/ProductCard'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { CARD_SORTS } from './search'
import { CardFilters } from './components/CardFilters'
import { useCardListPage } from './hooks/useCardListPage'

const CardListPage = memo(() => {
    const {
        t,
        search,
        cardSets,
        products,
        hasActiveFilter,
        isFilterOpen,
        toggleFilter,
        updateSearch,
        setPage,
        resetFilters,
    } = useCardListPage()
    const items = products.data?.items ?? []

    return (
        <StoreContainer className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{t('store.cards.title')}</h1>
                    {products.data && (
                        <p className="text-sm text-muted-foreground">
                            {t('store.cards.resultCount', { count: products.data.total })}
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="lg:hidden" onPress={toggleFilter}>
                        <SlidersHorizontal />
                        {t('store.filters.title')}
                    </Button>
                    <BsSelect
                        aria-label={t('store.sort.label')}
                        skipTranslation
                        isClearable={false}
                        className="w-48"
                        options={CARD_SORTS.map(sort => ({ id: sort, name: t(`store.sort.${sort}`) }))}
                        selectedValue={search.sort ?? 'newest'}
                        onChange={value => updateSearch({ sort: CARD_SORTS.find(sort => sort === value) })}
                    />
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
                <aside className={cn('lg:block', !isFilterOpen && 'hidden')}>
                    <CardFilters
                        search={search}
                        cardSets={cardSets}
                        hasActiveFilter={hasActiveFilter}
                        onChange={updateSearch}
                        onReset={resetFilters}
                    />
                </aside>

                <section className="min-w-0 space-y-6">
                    <QueryBoundary
                        isLoading={products.isLoading}
                        isError={products.isError}
                        onRetry={() => void products.refetch()}
                    >
                        {items.length === 0 ? (
                            <EmptyState
                                kind={hasActiveFilter ? 'no-match' : 'no-records'}
                                className="min-h-[280px]"
                                action={
                                    hasActiveFilter ? (
                                        <Button variant="outline" onPress={resetFilters}>
                                            {t('store.filters.reset')}
                                        </Button>
                                    ) : undefined
                                }
                            />
                        ) : (
                            <div
                                className={cn(
                                    'grid grid-cols-2 gap-4 transition-opacity md:grid-cols-3 xl:grid-cols-4',
                                    products.isPlaceholderData && 'opacity-60',
                                )}
                            >
                                {items.map(product => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        )}
                    </QueryBoundary>

                    {products.data && products.data.totalPages > 1 && (
                        <Pagination
                            value={search.page ?? 1}
                            pageCount={products.data.totalPages}
                            onChange={setPage}
                            isDisabled={products.isFetching}
                        />
                    )}
                </section>
            </div>
        </StoreContainer>
    )
})

CardListPage.displayName = 'CardListPage'
export default CardListPage
