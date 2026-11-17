import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { toast } from '@workspace/ui/components/Sonner'
import { useStoreCourse, useEnrollmentStatus } from '../../shared/hooks/useStoreQueries'
import { useEnrollFree } from '../../shared/hooks/useStoreMutations'
import { useStoreSession } from '../../shared/hooks/useStoreSession'
import { useCartStore } from '../../shared/stores/useCartStore'
import type { StoreCourseDetail, StoreLesson } from '../../shared/types'

export function useCourseDetailPage() {
    const { t } = useTranslation()
    const { slug } = useParams({ from: '/store/courses/$slug' })
    const navigate = useNavigate()
    const { isLoggedIn, login } = useStoreSession()
    const query = useStoreCourse(slug)
    const course: StoreCourseDetail | undefined = query.data

    const enrollment = useEnrollmentStatus(course?.id, isLoggedIn)
    const enrollFree = useEnrollFree()
    const addLine = useCartStore(state => state.addLine)
    const isInCart = useCartStore(state =>
        state.lines.some(line => line.itemType === 'COURSE' && line.courseId === course?.id),
    )
    const [previewLesson, setPreviewLesson] = useState<StoreLesson | null>(null)

    const isEnrolled = isLoggedIn && enrollment.data?.enrolled === true
    const isCheckingEnrollment = isLoggedIn && enrollment.isLoading

    const addToCart = () => {
        if (!course) return
        const result = addLine({
            itemType: 'COURSE',
            courseId: course.id,
            slug: course.slug,
            name: course.title,
            imageUrl: course.thumbnailUrl,
            unitPrice: course.price,
            quantity: 1,
        })
        if (result === 'added') toast.success({ title: t('store.cart.addedToast') })
        else toast.info({ title: t('store.cart.courseAlreadyInCart') })
    }

    const enrollForFree = () => {
        if (!course) return
        if (!isLoggedIn) {
            login()
            return
        }
        enrollFree.mutate(course.id, {
            onSuccess: () => {
                toast.success({ title: t('store.courseDetail.enrolledToast') })
                void navigate({ to: '/store/learn/$courseId', params: { courseId: course.id } })
            },
        })
    }

    return {
        t,
        query,
        course,
        isEnrolled,
        isCheckingEnrollment,
        isInCart,
        isEnrolling: enrollFree.isPending,
        previewLesson,
        openPreview: setPreviewLesson,
        closePreview: () => setPreviewLesson(null),
        addToCart,
        enrollForFree,
    }
}
