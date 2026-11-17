import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { GraduationCap, ImageOff, PlayCircle } from 'lucide-react'
import { buttonVariants } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { Progress } from '@workspace/ui/components/Progress'
import { LoginRequired } from '../shared/components/LoginRequired'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { useMyCoursesPage } from './hooks/useMyCoursesPage'

const MyCoursesPage = memo(() => {
    const { t, isLoggedIn, courses } = useMyCoursesPage()

    if (!isLoggedIn) {
        return (
            <StoreContainer>
                <LoginRequired />
            </StoreContainer>
        )
    }

    const items = courses.data ?? []

    return (
        <StoreContainer className="space-y-4">
            <h1 className="text-2xl font-bold tracking-tight">{t('store.myCourses.title')}</h1>

            <QueryBoundary
                isLoading={courses.isLoading}
                isError={courses.isError}
                onRetry={() => void courses.refetch()}
            >
                {items.length === 0 ? (
                    <EmptyState
                        kind="no-records"
                        className="min-h-[280px]"
                        title={t('store.myCourses.empty')}
                        description={t('store.myCourses.emptyDescription')}
                        action={
                            <Link to="/store/courses" className={buttonVariants({ size: 'lg' })}>
                                {t('store.nav.courses')}
                            </Link>
                        }
                    />
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map(course => (
                            <article
                                key={course.courseId}
                                className="flex flex-col overflow-hidden rounded-xl border bg-background-secondary shadow-sm"
                            >
                                <div className="aspect-video overflow-hidden bg-muted">
                                    {course.thumbnailUrl ? (
                                        <img
                                            src={course.thumbnailUrl}
                                            alt={course.title}
                                            loading="lazy"
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-full items-center justify-center text-muted-foreground/50">
                                            <ImageOff className="size-10" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-1 flex-col gap-3 p-4">
                                    <h2 className="line-clamp-2 font-semibold leading-snug">{course.title}</h2>
                                    {course.instructorName && (
                                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <GraduationCap className="size-3.5" />
                                            {course.instructorName}
                                        </p>
                                    )}
                                    <div className="mt-auto space-y-1.5">
                                        <Progress
                                            value={course.progressPercent}
                                            aria-label={t('store.myCourses.progress')}
                                            barClassName="h-2"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            {t('store.myCourses.progressText', {
                                                completed: course.completedCount,
                                                total: course.lessonCount,
                                                percent: course.progressPercent,
                                            })}
                                        </p>
                                    </div>
                                    <Link
                                        to="/store/learn/$courseId"
                                        params={{ courseId: course.courseId }}
                                        className={buttonVariants({ className: 'w-full' })}
                                    >
                                        <PlayCircle />
                                        {t('store.myCourses.continue')}
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </QueryBoundary>
        </StoreContainer>
    )
})

MyCoursesPage.displayName = 'MyCoursesPage'
export default MyCoursesPage
