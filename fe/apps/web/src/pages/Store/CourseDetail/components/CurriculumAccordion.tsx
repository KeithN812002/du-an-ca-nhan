import { memo } from 'react'
import { FileText, PlayCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@workspace/ui/components/Accordion'
import { Badge } from '@workspace/ui/components/Badge'
import { Button } from '@workspace/ui/components/Button'
import type { StoreLesson, StoreSection } from '../../shared/types'

interface CurriculumAccordionProps {
    sections: StoreSection[]
    onPreview: (lesson: StoreLesson) => void
}

export const CurriculumAccordion = memo(({ sections, onPreview }: CurriculumAccordionProps) => {
    const { t } = useTranslation()

    return (
        <Accordion type="multiple" defaultValue={['section-0']} className="rounded-xl border bg-background-secondary">
            {sections.map((section, sectionIndex) => (
                <AccordionItem key={section.id ?? sectionIndex} value={`section-${sectionIndex}`} className="px-4">
                    <AccordionTrigger>
                        <span className="min-w-0">
                            <span className="block truncate font-semibold">{section.title}</span>
                            <span className="block text-xs font-normal text-muted-foreground">
                                {t('store.course.lessonCount', { count: section.lessons.length })}
                            </span>
                        </span>
                    </AccordionTrigger>
                    <AccordionContent>
                        <ul className="divide-y rounded-lg border bg-background">
                            {section.lessons.map(lesson => (
                                <li key={lesson.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                                    {lesson.lessonType === 'VIDEO' ? (
                                        <PlayCircle className="size-4 shrink-0 text-red-500" />
                                    ) : (
                                        <FileText className="size-4 shrink-0 text-sky-600" />
                                    )}
                                    <span className="min-w-0 flex-1 truncate">{lesson.title}</span>
                                    {lesson.isPreview && (
                                        <Button variant="link" size="sm" onPress={() => onPreview(lesson)}>
                                            <Badge variant="outline">{t('store.course.preview')}</Badge>
                                        </Button>
                                    )}
                                    <span className="shrink-0 text-xs text-muted-foreground">
                                        {t('store.course.minutes', { count: lesson.durationMinutes })}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    )
})

CurriculumAccordion.displayName = 'CurriculumAccordion'
