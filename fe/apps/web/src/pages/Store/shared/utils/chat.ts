import type { StoreChatMessage } from '../types'

/** Backend limits: at most 20 messages per request, 1000 characters each. */
export const CHAT_MAX_HISTORY = 20
export const CHAT_MAX_LENGTH = 1000

/** Last messages that fit the backend limit, starting with a customer message as the Claude API expects. */
export const toChatHistory = (messages: StoreChatMessage[]): StoreChatMessage[] => {
    const recent = messages.slice(-CHAT_MAX_HISTORY)
    const firstUser = recent.findIndex(message => message.role === 'USER')
    return firstUser === -1 ? [] : recent.slice(firstUser)
}

export type ChatSegment = { type: 'text'; value: string } | { type: 'link'; value: string }

// Store paths the assistant is told to cite, e.g. /store/cards/<uuid> or /store/courses/<slug>.
const STORE_LINK = /\/store\/(?:cards|courses)\/[A-Za-z0-9-]+/g

/** Splits a reply into plain text and in-app store links so the widget can render them as router links. */
export const splitStoreLinks = (text: string): ChatSegment[] => {
    const segments: ChatSegment[] = []
    let last = 0
    for (const match of text.matchAll(STORE_LINK)) {
        const start = match.index ?? 0
        if (start > last) segments.push({ type: 'text', value: text.slice(last, start) })
        segments.push({ type: 'link', value: match[0] })
        last = start + match[0].length
    }
    if (last < text.length) segments.push({ type: 'text', value: text.slice(last) })
    return segments
}
