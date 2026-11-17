import { useMemo } from 'react'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from '@workspace/ui/components/Sonner'
import { useSetLessonCompleted } from '../../shared/hooks/useStoreMutations'
import { useEnrollmentStatus, useLearnData } from '../../shared/hooks/useStoreQueries'
import { useStoreSession } from '../../shared/hooks/useStoreSession'

const ROUTE_ID = '/store/learn/$courseId'

export function useLearnPage() {
    const { t } = useTranslation()
    const { courseId } = useParams({ from: ROUTE_ID })
    const search = useSearch({ from: ROUTE_ID })
    const navigate = useNavigate({ from: ROUTE_ID })
    const { isLoggedIn } = useStoreSession()
    // The backend answers "not enrolled" with a generic 400, so ask the enrollment status first
    // and only load the lesson content for an enrolled customer.
    const enrollment = useEnrollmentStatus(courseId, isLoggedIn)
    const isNotEnrolled = enrollment.data?.enrolled === false
    const query = useLearnData(courseId, isLoggedIn && enrollment.data?.enrolled === true)
    const setCompleted = useSetLessonCompleted()

    const course = query.data?.course
    const completedIds = useMemo(() => new Set(query.data?.completedLessonIds ?? []), [query.data])
    const lessons = useMemo(() => course?.sections.flatMap(section => section.lessons) ?? [], [course])

    // ?lesson= wins; otherwise resume at the first unfinished lesson (or the first one).
    const currentIndex = useMemo(() => {
        const requested = lessons.findIndex(lesson => lesson.id === search.lesson)
        if (requested >= 0) return requested
        const firstUnfinished = lessons.findIndex(lesson => !completedIds.has(lesson.id))
        return firstUnfinished >= 0 ? firstUnfinished : 0
    }, [lessons, search.lesson, completedIds])

    const currentLesson = lessons[currentIndex]
    const previousLesson = currentIndex > 0 ? lessons[currentIndex - 1] : undefined
    const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : undefined
    const isCurrentCompleted = currentLesson ? completedIds.has(currentLesson.id) : false

    const goToLesson = (lessonId: string) => {
        void navigate({ search: { lesson: lessonId } })
    }

    const toggleCompleted = () => {
        if (!currentLesson) return
        const completed = !isCurrentCompleted
        setCompleted.mutate(
            { courseId, lessonId: currentLesson.id, completed },
            {
                onSuccess: () => {
                    if (completed) toast.success({ title: t('store.learn.completedToast') })
                },
            },
        )
    }

    return {
        t,
        isLoggedIn,
        query,
        isLoading: enrollment.isLoading || query.isLoading,
        isError: enrollment.isError || query.isError,
        retry: () => void (enrollment.isError ? enrollment.refetch() : query.refetch()),
        course,
        lessons,
        completedIds,
        progressPercent: query.data?.progressPercent ?? 0,
        currentLesson,
        previousLesson,
        nextLesson,
        isCurrentCompleted,
        isNotEnrolled,
        isUpdating: setCompleted.isPending,
        goToLesson,
        toggleCompleted,
    }
}
