import { memo } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { BsInput, BsTextArea } from '@workspace/ui/components/Textfield'
import { BsNumberField } from '@workspace/ui/components/Numberfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { BsSwitch } from '@workspace/ui/components/Switch'
import { LESSON_TYPE_OPTIONS } from '../../shared/options'
import { MAX_URL_LENGTH } from '../../shared/types'
import type { CourseFormData } from '../../Course/types'
import { RowActions } from './RowActions'

interface CourseLessonRowProps {
    sectionIndex: number
    index: number
    count: number
    onMove: (from: number, to: number) => void
    onRemove: (index: number) => void
}

export const CourseLessonRow = memo(({ sectionIndex, index, count, onMove, onRemove }: CourseLessonRowProps) => {
    const { t } = useTranslation()
    const { control } = useFormContext<CourseFormData>()
    const base = `sections.${sectionIndex}.lessons.${index}` as const
    const lessonType = useWatch({ control, name: `${base}.lessonType` })

    return (
        <div className="flex items-start gap-2 rounded-md border bg-background p-3">
            <span className="mt-7 w-6 shrink-0 text-sm tabular-nums text-muted-foreground">{index + 1}</span>
            <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-4">
                <BsInput
                    label={t('shop.course.lesson.title')}
                    name={`${base}.title`}
                    maxLength={255}
                    isRequired
                    containerClassName="md:col-span-2"
                />
                <BsSelect
                    label={t('shop.course.lesson.lessonType')}
                    name={`${base}.lessonType`}
                    options={LESSON_TYPE_OPTIONS}
                    valueKey="value"
                    labelKey="label"
                    isRequired
                />
                <BsNumberField
                    label={t('shop.course.lesson.durationMinutes')}
                    name={`${base}.durationMinutes`}
                    minValue={0}
                    showStepper={false}
                />
                {lessonType === 'VIDEO' ? (
                    <BsInput
                        label={t('shop.course.lesson.videoUrl')}
                        name={`${base}.videoUrl`}
                        maxLength={MAX_URL_LENGTH}
                        isRequired
                        containerClassName="md:col-span-3"
                    />
                ) : (
                    <BsTextArea
                        label={t('shop.course.lesson.content')}
                        name={`${base}.content`}
                        rows={4}
                        isRequired
                        containerClassName="md:col-span-4"
                    />
                )}
                <BsSwitch label={t('shop.course.lesson.isPreview')} name={`${base}.isPreview`} />
            </div>
            <RowActions
                index={index}
                count={count}
                moveUpLabel={t('shop.course.actions.moveUp')}
                moveDownLabel={t('shop.course.actions.moveDown')}
                removeLabel={t('shop.course.actions.removeLesson')}
                onMove={onMove}
                onRemove={onRemove}
            />
        </div>
    )
})
CourseLessonRow.displayName = 'CourseLessonRow'
