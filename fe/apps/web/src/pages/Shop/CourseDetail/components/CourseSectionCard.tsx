import { memo } from 'react'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@workspace/ui/components/Button'
import { Card } from '@workspace/ui/components/Card'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { BsInput } from '@workspace/ui/components/Textfield'
import { DEFAULT_LESSON, type CourseFormData } from '../../Course/types'
import { CourseLessonRow } from './CourseLessonRow'
import { RowActions } from './RowActions'

interface CourseSectionCardProps {
    index: number
    count: number
    onMove: (from: number, to: number) => void
    onRemove: (index: number) => void
}

export const CourseSectionCard = memo(({ index, count, onMove, onRemove }: CourseSectionCardProps) => {
    const { t } = useTranslation()
    const { control } = useFormContext<CourseFormData>()
    const {
        fields: lessons,
        append,
        remove,
        move,
    } = useFieldArray({ control, name: `sections.${index}.lessons`, keyName: 'rowKey' })

    return (
        <Card className="gap-4 p-4">
            <div className="flex items-start gap-2">
                <BsInput
                    label={`${t('shop.course.section.title')} ${index + 1}`}
                    name={`sections.${index}.title`}
                    maxLength={255}
                    isRequired
                    containerClassName="min-w-0 flex-1"
                />
                <div className="pt-6">
                    <RowActions
                        index={index}
                        count={count}
                        moveUpLabel={t('shop.course.actions.moveUp')}
                        moveDownLabel={t('shop.course.actions.moveDown')}
                        removeLabel={t('shop.course.actions.removeSection')}
                        onMove={onMove}
                        onRemove={onRemove}
                    />
                </div>
            </div>

            <div className="space-y-3">
                {lessons.length === 0 ? (
                    <div className="rounded-md border">
                        <EmptyState variant="compact" title={t('shop.course.section.emptyLessons')} className="py-4" />
                    </div>
                ) : (
                    lessons.map((lesson, lessonIndex) => (
                        <CourseLessonRow
                            key={lesson.rowKey}
                            sectionIndex={index}
                            index={lessonIndex}
                            count={lessons.length}
                            onMove={move}
                            onRemove={remove}
                        />
                    ))
                )}
            </div>

            <Button variant="outline" onPress={() => append({ ...DEFAULT_LESSON })}>
                <Plus />
                {t('shop.course.actions.addLesson')}
            </Button>
        </Card>
    )
})
CourseSectionCard.displayName = 'CourseSectionCard'
