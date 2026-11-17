import type { TFunction } from 'i18next'
import { z } from 'zod'

/** Validation messages built from the core `forms.validation.*` copy. */
export const createMessages = (t: TFunction) => ({
    required: (label: string) => t('forms.validation.required', { label }),
    maxLength: (label: string, max: number) => t('forms.validation.maxLength', { label, max }),
    min: (label: string, min: number) => t('forms.validation.min', { label, min }),
})

export type ShopMessages = ReturnType<typeof createMessages>

/** Required, trimmed text. */
export const requiredText = (m: ShopMessages, label: string, max: number) =>
    z.string().trim().min(1, m.required(label)).max(max, m.maxLength(label, max))

/** Optional, trimmed text (empty string = not provided). */
export const optionalText = (m: ShopMessages, label: string, max: number) =>
    z.string().trim().max(max, m.maxLength(label, max))

/** Required number >= min; a cleared field (null) reads as "required". */
export const requiredNumber = (m: ShopMessages, label: string, min = 0) =>
    z
        .number({ required_error: m.required(label), invalid_type_error: m.required(label) })
        .min(min, m.min(label, min))

/** Optional number >= min. */
export const optionalNumber = (m: ShopMessages, label: string, min = 0) =>
    z.number({ invalid_type_error: m.required(label) }).min(min, m.min(label, min)).nullish()

/** Required choice from a fixed enum; any other value reads as "required". */
export const requiredEnum = <T extends readonly [string, ...string[]]>(m: ShopMessages, label: string, values: T) =>
    z.enum(values, { errorMap: () => ({ message: m.required(label) }) })
