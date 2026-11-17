import { memo } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@workspace/ui/components/Button'
import { Checkbox, CheckboxGroup } from '@workspace/ui/components/Checkbox'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { Pagination } from '@workspace/ui/components/Pagination'
import { cn } from '@workspace/ui/lib/utils'
import { CourseCard } from '../shared/components/CourseCard'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { COURSE_LEVELS } from '../shared/constants'
import type { CourseLevel } from '../shared/types'
import { useCourseListPage } from './hooks/useCourseListPage'

const CourseListPage = memo(() => {
    const { t, search, courses, hasActiveFilter, updateSearch, setPage, resetFilters } = useCourseListPage()
    const items = courses.data?.items ?? []

    return (
        <StoreContainer className="space-y-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">{t('store.courses.title')}</h1>
                <p className="text-sm text-muted-foreground">{t('store.courses.subtitle')}</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border bg-background-secondary p-4">
                <CheckboxGroup
                    aria-label={t('store.filters.level')}
                    className="flex flex-row flex-wrap items-center gap-x-5"
                    value={search.level ?? []}
                    onChange={next => updateSearch({ level: next.length > 0 ? (next as CourseLevel[]) : undefined })}
                >
                    {COURSE_LEVELS.map(level => (
                        <Checkbox key={level} value={level}>
                            {t(`store.level.${level}`)}
                        </Checkbox>
                    ))}
                </CheckboxGroup>
                <Checkbox
                    isSelected={!!search.free}
                    onChange={checked => updateSearch({ free: checked ? true : undefined })}
                >
                    {t('store.filters.freeOnly')}
                </Checkbox>
                {hasActiveFilter && (
                    <Button variant="ghost" size="sm" className="ml-auto" onPress={resetFilters}>
                        <RotateCcw />
                        {t('store.filters.reset')}
                    </Button>
                )}
            </div>

            <QueryBoundary
                isLoading={courses.isLoading}
                isError={courses.isError}
                onRetry={() => void courses.refetch()}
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
                            'grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
                            courses.isPlaceholderData && 'opacity-60',
                        )}
                    >
                        {items.map(course => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </div>
                )}
            </QueryBoundary>

            {courses.data && courses.data.totalPages > 1 && (
                <Pagination
                    value={search.page ?? 1}
                    pageCount={courses.data.totalPages}
                    onChange={setPage}
                    isDisabled={courses.isFetching}
                />
            )}
        </StoreContainer>
    )
})

CourseListPage.displayName = 'CourseListPage'
export default CourseListPage
