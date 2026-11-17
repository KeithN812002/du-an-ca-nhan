import { Link } from '@tanstack/react-router'
import { BookOpenCheck, Check, GraduationCap, ImageOff, ShoppingCart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button, buttonVariants } from '@workspace/ui/components/Button'
import { PriceTag } from '../../shared/components/PriceTag'
import type { StoreCourseDetail } from '../../shared/types'

interface PurchaseBoxProps {
    course: StoreCourseDetail
    isEnrolled: boolean
    isCheckingEnrollment: boolean
    isInCart: boolean
    isEnrolling: boolean
    onAddToCart: () => void
    onEnrollFree: () => void
}

/** Sticky price box: Go to course / Enrol free / Add to cart, depending on ownership and price. */
export function PurchaseBox({
    course,
    isEnrolled,
    isCheckingEnrollment,
    isInCart,
    isEnrolling,
    onAddToCart,
    onEnrollFree,
}: PurchaseBoxProps) {
    const { t } = useTranslation()

    return (
        <aside className="space-y-4 rounded-xl border bg-background-secondary p-4 shadow-sm lg:sticky lg:top-24">
            <div className="aspect-video overflow-hidden rounded-lg bg-muted">
                {course.thumbnailUrl ? (
                    <img src={course.thumbnailUrl} alt={course.title} className="size-full object-cover" />
                ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground/50">
                        <ImageOff className="size-10" />
                    </div>
                )}
            </div>

            <PriceTag price={course.price} listPrice={course.listPrice} className="text-2xl" />

            {isEnrolled ? (
                <Link
                    to="/store/learn/$courseId"
                    params={{ courseId: course.id }}
                    className={buttonVariants({ size: 'xl', className: 'w-full' })}
                >
                    <BookOpenCheck />
                    {t('store.courseDetail.goToCourse')}
                </Link>
            ) : course.price === 0 ? (
                <Button
                    size="xl"
                    className="w-full"
                    isDisabled={isEnrolling || isCheckingEnrollment}
                    onPress={onEnrollFree}
                >
                    <GraduationCap />
                    {t('store.courseDetail.enrollFree')}
                </Button>
            ) : isInCart ? (
                <>
                    <Button size="xl" className="w-full" variant="outline" isDisabled>
                        <Check />
                        {t('store.cart.inCart')}
                    </Button>
                    <Link
                        to="/store/cart"
                        className={buttonVariants({ variant: 'link', className: 'w-full justify-center' })}
                    >
                        {t('store.cart.viewCart')}
                    </Link>
                </>
            ) : (
                <Button size="xl" className="w-full" isDisabled={isCheckingEnrollment} onPress={onAddToCart}>
                    <ShoppingCart />
                    {t('store.cart.add')}
                </Button>
            )}

            <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>
                    {t('store.course.lessonsAndMinutes', { lessons: course.lessonCount, minutes: course.totalMinutes })}
                </li>
                <li>{t('store.courseDetail.lifetimeAccess')}</li>
            </ul>
        </aside>
    )
}
