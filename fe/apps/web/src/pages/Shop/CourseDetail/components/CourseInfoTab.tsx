import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@workspace/ui/components/Card'
import { BsInput, BsTextArea } from '@workspace/ui/components/Textfield'
import { BsNumberField } from '@workspace/ui/components/Numberfield'
import { BsSelect } from '@workspace/ui/components/Select'
import { BsSwitch } from '@workspace/ui/components/Switch'
import { ImageUrlField } from '../../shared/components/ImageUrlField'
import { COURSE_LEVEL_OPTIONS, PUBLISH_STATUS_OPTIONS } from '../../shared/options'
import { COURSE_SLUG_MAX } from '../../Course/types'

export const CourseInfoTab = memo(() => {
    const { t } = useTranslation()

    return (
        <Card className="gap-4 p-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <BsInput
                    label={t('shop.course.fields.title')}
                    name="title"
                    maxLength={255}
                    isRequired
                    containerClassName="xl:col-span-2"
                />
                <BsInput
                    label={t('shop.course.fields.slug')}
                    name="slug"
                    maxLength={COURSE_SLUG_MAX}
                    isRequired
                    description={t('shop.course.hints.slug')}
                />
                <BsInput
                    label={t('shop.course.fields.summary')}
                    name="summary"
                    maxLength={500}
                    containerClassName="md:col-span-2 xl:col-span-3"
                />
                <BsTextArea
                    label={t('shop.course.fields.description')}
                    name="description"
                    rows={5}
                    containerClassName="md:col-span-2 xl:col-span-3"
                />
                <BsSelect
                    label={t('shop.course.fields.level')}
                    name="level"
                    options={COURSE_LEVEL_OPTIONS}
                    valueKey="value"
                    labelKey="label"
                    isRequired
                />
                <BsNumberField
                    label={t('shop.course.fields.price')}
                    name="price"
                    minValue={0}
                    showStepper={false}
                    isRequired
                />
                <BsNumberField
                    label={t('shop.course.fields.listPrice')}
                    name="listPrice"
                    minValue={0}
                    showStepper={false}
                />
                <div className="md:col-span-2">
                    <ImageUrlField name="thumbnailUrl" label={t('shop.course.fields.thumbnailUrl')} />
                </div>
                <BsInput label={t('shop.course.fields.instructorName')} name="instructorName" maxLength={200} />
                <BsSelect
                    label={t('common.status')}
                    name="status"
                    options={PUBLISH_STATUS_OPTIONS}
                    valueKey="value"
                    labelKey="label"
                    isRequired
                />
                <BsSwitch label={t('shop.course.fields.isFeatured')} name="isFeatured" />
            </div>
        </Card>
    )
})
CourseInfoTab.displayName = 'CourseInfoTab'
