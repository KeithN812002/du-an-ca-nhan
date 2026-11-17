import { Link } from '@tanstack/react-router'
import { Clock, GraduationCap, ImageOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@workspace/ui/components/Badge'
import { PriceTag } from './PriceTag'
import type { StoreCourse } from '../types'

interface CourseCardProps {
    course: StoreCourse
}

export function CourseCard({ course }: CourseCardProps) {
    const { t } = useTranslation()

    return (
        <Link
            to="/store/courses/$slug"
            params={{ slug: course.slug }}
            className="group flex flex-col overflow-hidden rounded-xl border bg-background-secondary shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
            <div className="relative aspect-video overflow-hidden bg-muted">
                {course.thumbnailUrl ? (
                    <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        loading="lazy"
                        className="size-full object-cover transition duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground/50">
                        <ImageOff className="size-10" />
                    </div>
                )}
                <Badge className="absolute left-2 top-2">{t(`store.level.${course.level}`)}</Badge>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="line-clamp-2 font-semibold leading-snug">{course.title}</h3>
                {course.instructorName && (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <GraduationCap className="size-3.5" />
                        {course.instructorName}
                    </p>
                )}
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    {t('store.course.lessonsAndMinutes', { lessons: course.lessonCount, minutes: course.totalMinutes })}
                </p>
                <PriceTag price={course.price} listPrice={course.listPrice} className="mt-auto pt-2" />
            </div>
        </Link>
    )
}
