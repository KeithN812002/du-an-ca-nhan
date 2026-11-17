import { memo } from 'react'
import { CheckCircle2, Circle, FileText, PlayCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@workspace/ui/lib/utils'
import type { StoreSection } from '../../shared/types'

interface LearnSidebarProps {
    sections: StoreSection[]
    completedIds: Set<string>
    currentLessonId: string | undefined
    onSelect: (lessonId: string) => void
}

/** Curriculum outline: completed ticks, the lesson being watched is highlighted. */
export const LearnSidebar = memo(({ sections, completedIds, currentLessonId, onSelect }: LearnSidebarProps) => {
    const { t } = useTranslation()

    return (
        <nav
            aria-label={t('store.learn.curriculum')}
            className="overflow-y-auto rounded-xl border bg-background-secondary lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)]"
        >
            <h2 className="border-b px-4 py-3 font-semibold">{t('store.learn.curriculum')}</h2>
            {sections.map((section, sectionIndex) => (
                <div key={section.id ?? sectionIndex} className="border-b last:border-b-0">
                    <p className="bg-muted/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {section.title}
                    </p>
                    <ul>
                        {section.lessons.map(lesson => {
                            const isCompleted = completedIds.has(lesson.id)
                            const isCurrent = lesson.id === currentLessonId
                            return (
                                <li key={lesson.id}>
                                    <button
                                        type="button"
                                        aria-current={isCurrent ? 'true' : undefined}
                                        onClick={() => onSelect(lesson.id)}
                                        className={cn(
                                            'flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-muted/60',
                                            isCurrent && 'bg-primary/10 font-semibold',
                                        )}
                                    >
                                        {isCompleted ? (
                                            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                        ) : (
                                            <Circle className="size-4 shrink-0 text-muted-foreground/60" />
                                        )}
                                        <span className="min-w-0 flex-1 truncate">{lesson.title}</span>
                                        {lesson.lessonType === 'VIDEO' ? (
                                            <PlayCircle className="size-3.5 shrink-0 text-muted-foreground" />
                                        ) : (
                                            <FileText className="size-3.5 shrink-0 text-muted-foreground" />
                                        )}
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    )
})

LearnSidebar.displayName = 'LearnSidebar'
