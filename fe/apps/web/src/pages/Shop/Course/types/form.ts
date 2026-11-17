import type { TFunction } from 'i18next'
import { z } from 'zod'
import { blankToUndefined, isHttpUrl } from '../../shared/format'
import { MAX_URL_LENGTH, SHOP_ENUMS } from '../../shared/types'
import {
    createMessages,
    optionalNumber,
    optionalText,
    requiredEnum,
    requiredNumber,
    requiredText,
    type ShopMessages,
} from '../../shared/validation'
import type { CourseDetailResponse, CourseSaveRequest } from './index'

export const COURSE_SLUG_MAX = 150
const SLUG_PATTERN = /^[a-z0-9-]+$/

const createLessonSchema = (t: TFunction, m: ShopMessages) =>
    z
        .object({
            id: z.string().optional(),
            title: requiredText(m, t('shop.course.lesson.title'), 255),
            lessonType: requiredEnum(m, t('shop.course.lesson.lessonType'), SHOP_ENUMS.lessonType),
            videoUrl: optionalText(m, t('shop.course.lesson.videoUrl'), MAX_URL_LENGTH),
            content: z.string(),
            durationMinutes: requiredNumber(m, t('shop.course.lesson.durationMinutes'), 0).int(
                t('forms.validation.integer', { label: t('shop.course.lesson.durationMinutes') }),
            ),
            isPreview: z.boolean(),
        })
        .superRefine((lesson, ctx) => {
            // A video lesson needs an http(s) address, a text lesson needs content.
            if (lesson.lessonType === 'VIDEO') {
                if (!lesson.videoUrl) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ['videoUrl'],
                        message: m.required(t('shop.course.lesson.videoUrl')),
                    })
                } else if (!isHttpUrl(lesson.videoUrl)) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ['videoUrl'],
                        message: t('shop.course.validation.videoUrlInvalid'),
                    })
                }
            } else if (!lesson.content.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['content'],
                    message: m.required(t('shop.course.lesson.content')),
                })
            }
        })

export const createCourseSchema = (t: TFunction) => {
    const m = createMessages(t)
    const section = z.object({
        id: z.string().optional(),
        title: requiredText(m, t('shop.course.section.title'), 255),
        lessons: z.array(createLessonSchema(t, m)),
    })

    return z
        .object({
            title: requiredText(m, t('shop.course.fields.title'), 255),
            slug: requiredText(m, t('shop.course.fields.slug'), COURSE_SLUG_MAX).regex(
                SLUG_PATTERN,
                t('shop.course.validation.slugPattern'),
            ),
            summary: optionalText(m, t('shop.course.fields.summary'), 500),
            description: z.string(),
            level: requiredEnum(m, t('shop.course.fields.level'), SHOP_ENUMS.courseLevel),
            price: requiredNumber(m, t('shop.course.fields.price'), 0),
            listPrice: optionalNumber(m, t('shop.course.fields.listPrice'), 0),
            thumbnailUrl: optionalText(m, t('shop.course.fields.thumbnailUrl'), MAX_URL_LENGTH),
            instructorName: optionalText(m, t('shop.course.fields.instructorName'), 200),
            isFeatured: z.boolean(),
            status: requiredEnum(m, t('common.status'), SHOP_ENUMS.publishStatus),
            sections: z.array(section),
        })
        .superRefine((course, ctx) => {
            if (typeof course.listPrice === 'number' && course.listPrice < course.price) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['listPrice'],
                    message: t('shop.course.validation.listPriceInvalid'),
                })
            }
            // A published course must have at least one lesson.
            const lessonCount = course.sections.reduce((total, item) => total + item.lessons.length, 0)
            if (course.status === 'PUBLISHED' && lessonCount === 0) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['sections'],
                    message: t('shop.course.validation.publishNoLesson'),
                })
            }
        })
}

export type CourseFormData = z.infer<ReturnType<typeof createCourseSchema>>
export type SectionFormData = CourseFormData['sections'][number]
export type LessonFormData = SectionFormData['lessons'][number]

export const DEFAULT_LESSON: LessonFormData = {
    title: '',
    lessonType: 'VIDEO',
    videoUrl: '',
    content: '',
    durationMinutes: 0,
    isPreview: false,
}

export const DEFAULT_SECTION: SectionFormData = { title: '', lessons: [] }

export const DEFAULT_COURSE_FORM: CourseFormData = {
    title: '',
    slug: '',
    summary: '',
    description: '',
    level: 'BEGINNER',
    price: 0,
    listPrice: null,
    thumbnailUrl: '',
    instructorName: '',
    isFeatured: false,
    status: 'DRAFT',
    sections: [],
}

export const toCourseForm = (detail: CourseDetailResponse): CourseFormData => ({
    title: detail.title,
    slug: detail.slug,
    summary: detail.summary ?? '',
    description: detail.description ?? '',
    level: detail.level,
    price: detail.price,
    listPrice: detail.listPrice ?? null,
    thumbnailUrl: detail.thumbnailUrl ?? '',
    instructorName: detail.instructorName ?? '',
    isFeatured: detail.isFeatured,
    status: detail.status,
    sections: detail.sections.map(section => ({
        id: section.id,
        title: section.title,
        lessons: section.lessons.map(lesson => ({
            id: lesson.id,
            title: lesson.title,
            lessonType: lesson.lessonType,
            videoUrl: lesson.videoUrl ?? '',
            content: lesson.content ?? '',
            durationMinutes: lesson.durationMinutes,
            isPreview: lesson.isPreview,
        })),
    })),
})

/** Lessons keep only the field their type uses; array order becomes the sort order on the server. */
export const toCourseRequest = (form: CourseFormData): CourseSaveRequest => ({
    title: form.title,
    slug: form.slug,
    summary: blankToUndefined(form.summary),
    description: blankToUndefined(form.description),
    level: form.level,
    price: form.price,
    listPrice: form.listPrice ?? undefined,
    thumbnailUrl: blankToUndefined(form.thumbnailUrl),
    instructorName: blankToUndefined(form.instructorName),
    isFeatured: form.isFeatured,
    status: form.status,
    sections: form.sections.map(section => ({
        id: section.id || undefined,
        title: section.title,
        lessons: section.lessons.map(lesson => ({
            id: lesson.id || undefined,
            title: lesson.title,
            lessonType: lesson.lessonType,
            videoUrl: lesson.lessonType === 'VIDEO' ? blankToUndefined(lesson.videoUrl) : undefined,
            content: lesson.lessonType === 'TEXT' ? blankToUndefined(lesson.content) : undefined,
            durationMinutes: lesson.durationMinutes,
            isPreview: lesson.isPreview,
        })),
    })),
})
