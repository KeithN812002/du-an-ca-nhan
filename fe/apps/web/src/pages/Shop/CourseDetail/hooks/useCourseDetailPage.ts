import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useMenuLocalizedTitle, usePageSkeleton } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { slugify } from '../../shared/format'
import { useShopDetail } from '../../shared/hooks/useShopDetail'
import { useCourseDetail, useCreateCourse, useUpdateCourse } from '../../Course/hooks'
import {
    COURSE_SLUG_MAX,
    DEFAULT_COURSE_FORM,
    createCourseSchema,
    toCourseForm,
    toCourseRequest,
    type CourseFormData,
} from '../../Course/types'

export type CourseTab = 'info' | 'curriculum'

export const COURSE_TABS: readonly CourseTab[] = ['info', 'curriculum']

export const isCourseTab = (key: unknown): key is CourseTab => COURSE_TABS.some(tab => tab === key)

export const useCourseDetailPage = (menuItem: MenuItem) => {
    const { t } = useTranslation()
    const title = useMenuLocalizedTitle(menuItem)
    const { id, isNew, parentMenuCode, goBack } = useShopDetail(menuItem)
    const [tab, setTab] = useState<CourseTab>('info')

    const detailQuery = useCourseDetail(isNew ? null : id)
    const createMutation = useCreateCourse()
    const updateMutation = useUpdateCourse()

    const schema = useMemo(() => createCourseSchema(t), [t])
    const methods = useForm<CourseFormData>({
        resolver: zodResolver(schema),
        defaultValues: DEFAULT_COURSE_FORM,
        mode: 'onTouched',
    })
    const { reset, watch, getValues, setValue, handleSubmit } = methods

    // The slug follows the title until the user types their own; a saved course keeps its slug.
    const slugEdited = useRef(false)
    const slugWrittenByTitle = useRef(false)

    const detail = detailQuery.data
    useEffect(() => {
        if (isNew) {
            reset(DEFAULT_COURSE_FORM)
            slugEdited.current = false
        } else if (detail) {
            reset(toCourseForm(detail))
            slugEdited.current = true
        }
    }, [isNew, detail, reset])

    useEffect(() => {
        const subscription = watch((_, { name }) => {
            if (name === 'slug' && !slugWrittenByTitle.current) {
                slugEdited.current = getValues('slug') !== ''
            }
            if (name === 'title' && !slugEdited.current) {
                const suggestion = slugify(getValues('title'), COURSE_SLUG_MAX)
                slugWrittenByTitle.current = true
                setValue('slug', suggestion, { shouldValidate: suggestion !== '' })
                slugWrittenByTitle.current = false
            }
        })
        return () => subscription.unsubscribe()
    }, [watch, getValues, setValue])

    const { showFullSkeleton } = usePageSkeleton(detailQuery.isLoading, !!detail)

    const save = handleSubmit(
        async form => {
            const payload = toCourseRequest(form)
            try {
                if (isNew) await createMutation.mutateAsync(payload)
                else await updateMutation.mutateAsync({ ...payload, id })
                goBack()
            } catch {
                // The global mutation handler already toasted the error; stay on the form for a retry.
            }
        },
        errors => {
            // Reveal the tab holding the first problem so the message is not hidden.
            const hasInfoError = Object.keys(errors).some(field => field !== 'sections')
            setTab(hasInfoError ? 'info' : 'curriculum')
        },
    )
    const handleSave = useCallback(() => save(), [save])

    return {
        t,
        title,
        isNew,
        parentMenuCode,
        detail,
        methods,
        tab,
        setTab,
        isError: detailQuery.isError,
        showFullSkeleton: !isNew && showFullSkeleton,
        finalLoading: createMutation.isPending || updateMutation.isPending,
        loadingMessage: t('common.saving'),
        handleSave,
        goBack,
    }
}
