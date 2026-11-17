import { ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import type { StoreLesson } from '../types'
import { resolveVideoEmbed } from '../utils/video-embed'

interface LessonContentProps {
    lesson: Pick<StoreLesson, 'title' | 'lessonType' | 'videoUrl' | 'content'>
}

/**
 * Renders a lesson body: VIDEO as a responsive YouTube/Vimeo iframe (or a link for other
 * hosts), TEXT as plain paragraphs. Content is never injected as HTML.
 */
export function LessonContent({ lesson }: LessonContentProps) {
    const { t } = useTranslation()

    if (lesson.lessonType === 'TEXT') {
        return lesson.content ? (
            <div className="whitespace-pre-line break-words text-sm leading-7">{lesson.content}</div>
        ) : (
            <EmptyState kind="no-records" variant="compact" title={t('store.lesson.noContent')} />
        )
    }

    const video = resolveVideoEmbed(lesson.videoUrl)
    if (!video) {
        return <EmptyState kind="no-records" variant="compact" title={t('store.lesson.noVideo')} />
    }

    if (video.kind === 'link') {
        return (
            <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary-foreground underline-offset-4 hover:underline"
            >
                <ExternalLink className="size-4" />
                {t('store.lesson.openVideo')}
            </a>
        )
    }

    return (
        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            <iframe
                src={video.url}
                title={lesson.title}
                className="size-full"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
            />
        </div>
    )
}
