import type { TFunction } from 'i18next'
import { z } from 'zod'
import { StatusEnum } from '@/constants/options'
import { blankToUndefined } from '../../shared/format'
import { MAX_URL_LENGTH } from '../../shared/types'
import { createMessages, optionalText, requiredText } from '../../shared/validation'
import type { CardSetResponse, CardSetSaveRequest } from './index'

export const CARD_SET_CODE_MAX = 20
const CARD_SET_CODE_PATTERN = /^[A-Z0-9-]+$/

export const createCardSetSchema = (t: TFunction) => {
    const m = createMessages(t)
    return z.object({
        code: requiredText(m, t('shop.cardSet.fields.code'), CARD_SET_CODE_MAX).regex(
            CARD_SET_CODE_PATTERN,
            t('shop.cardSet.validation.codePattern'),
        ),
        name: requiredText(m, t('shop.cardSet.fields.name'), 200),
        series: optionalText(m, t('shop.cardSet.fields.series'), 100),
        releaseDate: z.string().nullish(),
        logoUrl: optionalText(m, t('shop.cardSet.fields.logoUrl'), MAX_URL_LENGTH),
        isActive: z.boolean(),
    })
}

export type CardSetFormData = z.infer<ReturnType<typeof createCardSetSchema>>

export const DEFAULT_CARD_SET_FORM: CardSetFormData = {
    code: '',
    name: '',
    series: '',
    releaseDate: '',
    logoUrl: '',
    isActive: true,
}

export const toCardSetForm = (row: CardSetResponse): CardSetFormData => ({
    code: row.code,
    name: row.name,
    series: row.series ?? '',
    releaseDate: row.releaseDate ? row.releaseDate.slice(0, 10) : '',
    logoUrl: row.logoUrl ?? '',
    isActive: row.status === StatusEnum.ACTIVE,
})

export const toCardSetRequest = (form: CardSetFormData): CardSetSaveRequest => ({
    code: form.code,
    name: form.name,
    series: blankToUndefined(form.series),
    releaseDate: form.releaseDate || undefined,
    logoUrl: blankToUndefined(form.logoUrl),
    status: form.isActive ? StatusEnum.ACTIVE : StatusEnum.INACTIVE,
})
