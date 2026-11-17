import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, CheckCircle2 } from 'lucide-react'
import { Button, buttonVariants } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { Progress } from '@workspace/ui/components/Progress'
import { LessonContent } from '../shared/components/LessonContent'
import { LoginRequired } from '../shared/components/LoginRequired'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { LearnSidebar } from './components/LearnSidebar'
import { useLearnPage } from './hooks/useLearnPage'

const LearnPage = memo(() => {
    const {
        t,
        isLoggedIn,
        query,
        course,
        completedIds,
        progressPercent,
        currentLesson,
        previousLesson,
        nextLesson,
        isCurrentCompleted,
        isNotEnrolled,
        isLoading,
        isError,
        retry,
        isUpdating,
        goToLesson,
        toggleCompleted,
    } = useLearnPage()

    if (!isLoggedIn) {
        return (
            <StoreContainer>
                <LoginRequired />
            </StoreContainer>
        )
    }

    if (isNotEnrolled) {
        return (
            <StoreContainer>
                <EmptyState
                    kind="blocked"
                    className="min-h-[320px]"
                    title={t('store.learn.notEnrolledTitle')}
                    description={t('store.learn.notEnrolledDescription')}
                    action={
                        <Link to="/store/courses" className={buttonVariants({ size: 'lg' })}>
                            {t('store.nav.courses')}
                        </Link>
                    }
                />
            </StoreContainer>
        )
    }

    return (
        <StoreContainer className="space-y-4">
            <QueryBoundary isLoading={isLoading} isError={isError} onRetry={retry}>
                {!course || !currentLesson ? (
                    <EmptyState kind="no-records" className="min-h-[280px]" title={t('store.learn.noLessons')} />
                ) : (
                    <>
                        <div className="space-y-3">
                            <Link to="/store/account/courses" className={buttonVariants({ variant: 'ghost' })}>
                                <ArrowLeft />
                                {t('store.learn.backToMyCourses')}
                            </Link>
                            <div className="flex flex-wrap items-end justify-between gap-3">
                                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{course.title}</h1>
                                <div className="w-full sm:w-64">
                                    <Progress
                                        value={progressPercent}
                                        aria-label={t('store.learn.progress')}
                                        barClassName="h-2.5"
                                    />
                                    <p className="mt-1 text-right text-xs text-muted-foreground">
                                        {t('store.learn.progressText', { percent: progressPercent })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
                            <section className="min-w-0 space-y-4">
                                <h2 className="text-lg font-semibold">{currentLesson.title}</h2>
                                <LessonContent key={currentLesson.id} lesson={currentLesson} />

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                                    <Button
                                        variant="outline"
                                        isDisabled={!previousLesson}
                                        onPress={() => previousLesson && goToLesson(previousLesson.id)}
                                    >
                                        <ArrowLeft />
                                        {t('store.learn.previous')}
                                    </Button>

                                    <Button
                                        variant={isCurrentCompleted ? 'outline' : 'success'}
                                        isDisabled={isUpdating}
                                        onPress={toggleCompleted}
                                    >
                                        {isCurrentCompleted ? <CheckCircle2 className="text-emerald-600" /> : <Check />}
                                        {isCurrentCompleted
                                            ? t('store.learn.markIncomplete')
                                            : t('store.learn.markComplete')}
                                    </Button>

                                    <Button
                                        isDisabled={!nextLesson}
                                        onPress={() => nextLesson && goToLesson(nextLesson.id)}
                                    >
                                        {t('store.learn.next')}
                                        <ArrowRight />
                                    </Button>
                                </div>
                            </section>

                            <LearnSidebar
                                sections={course.sections}
                                completedIds={completedIds}
                                currentLessonId={currentLesson.id}
                                onSelect={goToLesson}
                            />
                        </div>
                    </>
                )}
            </QueryBoundary>
        </StoreContainer>
    )
})

LearnPage.displayName = 'LearnPage'
export default LearnPage
