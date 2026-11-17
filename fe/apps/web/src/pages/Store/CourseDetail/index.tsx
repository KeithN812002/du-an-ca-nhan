import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { Clock, GraduationCap, Layers } from 'lucide-react'
import { Badge } from '@workspace/ui/components/Badge'
import { buttonVariants } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { QueryBoundary } from '../shared/components/QueryBoundary'
import { StoreContainer } from '../shared/components/StoreContainer'
import { CurriculumAccordion } from './components/CurriculumAccordion'
import { PreviewDialog } from './components/PreviewDialog'
import { PurchaseBox } from './components/PurchaseBox'
import { useCourseDetailPage } from './hooks/useCourseDetailPage'

const CourseDetailPage = memo(() => {
    const {
        t,
        query,
        course,
        isEnrolled,
        isCheckingEnrollment,
        isInCart,
        isEnrolling,
        previewLesson,
        openPreview,
        closePreview,
        addToCart,
        enrollForFree,
    } = useCourseDetailPage()

    return (
        <StoreContainer className="space-y-6">
            <QueryBoundary isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()}>
                {!course ? (
                    <EmptyState
                        kind="no-records"
                        className="min-h-[280px]"
                        title={t('store.courseDetail.notFound')}
                        action={
                            <Link to="/store/courses" className={buttonVariants({ variant: 'outline' })}>
                                {t('store.courseDetail.backToList')}
                            </Link>
                        }
                    />
                ) : (
                    <>
                        <section className="space-y-3 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-200 to-red-200 px-6 py-8 text-slate-900 sm:px-10">
                            <Badge variant="secondary" className="bg-white/70 text-slate-900">
                                {t(`store.level.${course.level}`)}
                            </Badge>
                            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">{course.title}</h1>
                            {course.summary && <p className="max-w-3xl text-base text-slate-800">{course.summary}</p>}
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-800">
                                {course.instructorName && (
                                    <span className="flex items-center gap-1.5">
                                        <GraduationCap className="size-4" />
                                        {course.instructorName}
                                    </span>
                                )}
                                <span className="flex items-center gap-1.5">
                                    <Layers className="size-4" />
                                    {t('store.course.lessonCount', { count: course.lessonCount })}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock className="size-4" />
                                    {t('store.course.minutes', { count: course.totalMinutes })}
                                </span>
                            </div>
                        </section>

                        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
                            <div className="min-w-0 order-2 space-y-8 lg:order-1">
                                {course.description && (
                                    <section className="space-y-2">
                                        <h2 className="text-lg font-bold">{t('store.courseDetail.about')}</h2>
                                        <p className="whitespace-pre-line text-sm leading-7 text-foreground/80">
                                            {course.description}
                                        </p>
                                    </section>
                                )}
                                <section className="space-y-3">
                                    <h2 className="text-lg font-bold">{t('store.courseDetail.curriculum')}</h2>
                                    {course.sections.length === 0 ? (
                                        <EmptyState kind="no-records" variant="compact" />
                                    ) : (
                                        <CurriculumAccordion sections={course.sections} onPreview={openPreview} />
                                    )}
                                </section>
                            </div>

                            <div className="order-1 lg:order-2">
                                <PurchaseBox
                                    course={course}
                                    isEnrolled={isEnrolled}
                                    isCheckingEnrollment={isCheckingEnrollment}
                                    isInCart={isInCart}
                                    isEnrolling={isEnrolling}
                                    onAddToCart={addToCart}
                                    onEnrollFree={enrollForFree}
                                />
                            </div>
                        </div>

                        <PreviewDialog lesson={previewLesson} onClose={closePreview} />
                    </>
                )}
            </QueryBoundary>
        </StoreContainer>
    )
})

CourseDetailPage.displayName = 'CourseDetailPage'
export default CourseDetailPage
