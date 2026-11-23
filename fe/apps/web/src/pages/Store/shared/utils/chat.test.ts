import { describe, expect, it } from 'vitest'
import type { StoreChatMessage } from '../types'
import { CHAT_MAX_HISTORY, splitStoreLinks, toChatHistory } from './chat'

const turn = (role: StoreChatMessage['role'], content = role): StoreChatMessage => ({ role, content })

describe('toChatHistory', () => {
    it('keeps the last messages within the backend limit and starts with a customer message', () => {
        const messages = Array.from({ length: CHAT_MAX_HISTORY + 1 }, (_, i) =>
            turn(i % 2 === 0 ? 'USER' : 'ASSISTANT'),
        )
        const history = toChatHistory(messages)

        expect(history.length).toBeLessThanOrEqual(CHAT_MAX_HISTORY)
        expect(history[0].role).toBe('USER')
        expect(history.at(-1)).toBe(messages.at(-1))
    })

    it('returns nothing when there is no customer message yet', () => {
        expect(toChatHistory([turn('ASSISTANT')])).toEqual([])
    })
})

describe('splitStoreLinks', () => {
    it('turns card and course paths into link segments', () => {
        expect(splitStoreLinks('Xem /store/cards/abc-123 hoặc /store/courses/nhap-mon.')).toEqual([
            { type: 'text', value: 'Xem ' },
            { type: 'link', value: '/store/cards/abc-123' },
            { type: 'text', value: ' hoặc ' },
            { type: 'link', value: '/store/courses/nhap-mon' },
            { type: 'text', value: '.' },
        ])
    })

    it('leaves text without store paths untouched', () => {
        expect(splitStoreLinks('Không có link /store/cart')).toEqual([
            { type: 'text', value: 'Không có link /store/cart' },
        ])
    })
})
