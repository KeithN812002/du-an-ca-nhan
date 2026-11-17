import { pickString } from '../shared/utils/search-params'

export interface LearnSearch {
    /** Id of the lesson being watched; the first unfinished lesson is used when absent. */
    lesson?: string
}

export const parseLearnSearch = (raw: Record<string, unknown>): LearnSearch => ({
    lesson: pickString(raw.lesson),
})
