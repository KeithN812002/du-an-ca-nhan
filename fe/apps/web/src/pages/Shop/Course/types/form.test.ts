import { describe, expect, it } from 'vitest'
import { fakeT, issuePaths } from '@/testing/fake-t'
import {
    createCourseSchema,
    DEFAULT_COURSE_FORM,
    DEFAULT_LESSON,
    toCourseRequest,
    type CourseFormData,
    type LessonFormData,
} from './form'

const schema = createCourseSchema(fakeT)

const lesson = (overrides: Partial<LessonFormData> = {}): LessonFormData => ({
    ...DEFAULT_LESSON,
    title: 'Bài 1',
    videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
    ...overrides,
})

const course = (overrides: Partial<CourseFormData> = {}): CourseFormData => ({
    ...DEFAULT_COURSE_FORM,
    title: 'Nhập môn',
    slug: 'nhap-mon',
    price: 100_000,
    sections: [{ title: 'Chương 1', lessons: [lesson()] }],
    ...overrides,
})

describe('createCourseSchema', () => {
    it('accepts a complete course', () => {
        expect(schema.safeParse(course({ status: 'PUBLISHED' })).success).toBe(true)
    })

    it('rejects publishing a course without lessons (BR-08)', () => {
        expect(issuePaths(schema.safeParse(course({ status: 'PUBLISHED', sections: [] })))).toEqual(['sections'])
        expect(schema.safeParse(course({ status: 'DRAFT', sections: [] })).success).toBe(true)
    })

    it('requires an http(s) URL for video lessons and content for text lessons (BR-09)', () => {
        const withLessons = (...lessons: LessonFormData[]) => course({ sections: [{ title: 'C1', lessons }] })

        expect(issuePaths(schema.safeParse(withLessons(lesson({ videoUrl: '' }))))).toEqual([
            'sections.0.lessons.0.videoUrl',
        ])
        expect(issuePaths(schema.safeParse(withLessons(lesson({ videoUrl: 'javascript:alert(1)' }))))).toEqual([
            'sections.0.lessons.0.videoUrl',
        ])
        expect(issuePaths(schema.safeParse(withLessons(lesson({ lessonType: 'TEXT', content: '  ' }))))).toEqual([
            'sections.0.lessons.0.content',
        ])
    })

    it('enforces the slug pattern (BR-07) and list price >= price', () => {
        expect(issuePaths(schema.safeParse(course({ slug: 'Nhap Mon' })))).toEqual(['slug'])
        expect(issuePaths(schema.safeParse(course({ listPrice: 50_000 })))).toEqual(['listPrice'])
    })
})

describe('toCourseRequest', () => {
    it('keeps only the field each lesson type uses', () => {
        const request = toCourseRequest(
            course({
                sections: [
                    {
                        title: 'C1',
                        lessons: [
                            lesson({ content: 'stale text' }),
                            lesson({ lessonType: 'TEXT', content: 'Ghi chú', videoUrl: 'https://old' }),
                        ],
                    },
                ],
            }),
        )
        const [video, text] = request.sections[0].lessons

        expect(video).toMatchObject({ videoUrl: 'https://youtu.be/dQw4w9WgXcQ', content: undefined })
        expect(text).toMatchObject({ content: 'Ghi chú', videoUrl: undefined })
    })
})
