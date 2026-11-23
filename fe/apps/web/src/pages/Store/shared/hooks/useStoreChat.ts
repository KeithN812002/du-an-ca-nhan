import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { getErrorMessage } from '@/utils/api.utils'
import { useLanguage } from '@/i18n'
import { sendStoreChat } from '../services/storeService'
import type { StoreChatMessage } from '../types'
import { toChatHistory } from '../utils/chat'

/**
 * Conversation state for the storefront chatbot. The backend is stateless, so the history lives here and is
 * resent with every question; it survives page changes because the widget is mounted in the store layout.
 */
export const useStoreChat = () => {
    const { t } = useTranslation()
    const { language } = useLanguage()
    const [messages, setMessages] = useState<StoreChatMessage[]>([])
    const [error, setError] = useState<string | null>(null)

    const mutation = useMutation({
        mutationFn: sendStoreChat,
        // Errors are shown inside the chat panel instead of the global toast.
        meta: { skipGlobalError: true },
    })

    /** Sends a question; resolves to false (and keeps the text for the input) when the backend fails. */
    const send = async (text: string): Promise<boolean> => {
        const question: StoreChatMessage = { role: 'USER', content: text.trim() }
        const next = [...messages, question]
        setMessages(next)
        setError(null)
        try {
            const reply = await mutation.mutateAsync({ messages: toChatHistory(next), language })
            setMessages([...next, { role: 'ASSISTANT', content: reply }])
            return true
        } catch (err) {
            // Drop the unanswered question so the history keeps alternating turns.
            setMessages(messages)
            setError(getErrorMessage(err, t('store.chat.error')).message)
            return false
        }
    }

    const reset = () => {
        setMessages([])
        setError(null)
    }

    return { messages, error, isSending: mutation.isPending, send, reset }
}
