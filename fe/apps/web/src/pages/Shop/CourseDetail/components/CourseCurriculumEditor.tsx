import { memo, useCallback } from 'react'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@workspace/ui/components/Button'
import { EmptyState } from '@workspace/ui/components/EmptyState'
import { confirmDelete } from '../../shared/confirmDelete'
import { DEFAULT_SECTION, type CourseFormData } from '../../Course/types'
import { CourseSectionCard } from './CourseSectionCard'

export const CourseCurriculumEditor = memo(() => {
    const { t } = useTranslation()
    const {
        control,
        getValues,
        formState: { errors },
    } = useFormContext<CourseFormData>()
    const { fields, append, remove, move } = useFieldArray({ control, name: 'sections', keyName: 'rowKey' })
    const arrayError = errors.sections?.message ?? errors.sections?.root?.message

    // Removing a section also drops its lessons, so a non-empty one asks first.
    const handleRemove = useCallback(
        (index: number) => {
            const section = getValues(`sections.${index}`)
            if (section.lessons.length === 0) {
                remove(index)
                return
            }
            confirmDelete(
                t,
                t('shop.course.messages.confirmRemoveSection', { name: section.title, count: section.lessons.length }),
                async () => remove(index),
            )
        },
        [getValues, remove, t],
    )

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{t('shop.course.sections.curriculum')}</h3>
                <Button variant="outline" onPress={() => append({ ...DEFAULT_SECTION, lessons: [] })}>
                    <Plus />
                    {t('shop.course.actions.addSection')}
                </Button>
            </div>

            {arrayError && <p className="text-xs font-medium text-destructive">{arrayError}</p>}

            {fields.length === 0 ? (
                <div className="rounded-md border">
                    <EmptyState title={t('shop.course.sections.empty')} className="py-8" />
                </div>
            ) : (
                fields.map((section, index) => (
                    <CourseSectionCard
                        key={section.rowKey}
                        index={index}
                        count={fields.length}
                        onMove={move}
                        onRemove={handleRemove}
                    />
                ))
            )}
        </div>
    )
})
CourseCurriculumEditor.displayName = 'CourseCurriculumEditor'
