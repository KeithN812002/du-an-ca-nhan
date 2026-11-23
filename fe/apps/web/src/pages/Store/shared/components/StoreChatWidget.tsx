import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { Bot, Loader2, MessageCircle, RotateCcw, Send, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@workspace/ui/components/Button'
import { cn } from '@workspace/ui/lib/utils'
import { useStoreChat } from '../hooks/useStoreChat'
import type { StoreChatMessage } from '../types'
import { CHAT_MAX_LENGTH, splitStoreLinks } from '../utils/chat'

const SUGGESTION_KEYS = [
    'store.chat.suggestions.charizard',
    'store.chat.suggestions.sealed',
    'store.chat.suggestions.course',
] as const

/** Floating shopping assistant: answers questions about cards and courses from the live catalog. */
export function StoreChatWidget() {
    const { t } = useTranslation()
    const { messages, error, isSending, send, reset } = useStoreChat()
    const [isOpen, setIsOpen] = useState(false)
    const [draft, setDraft] = useState('')
    const listRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
    }, [messages, isSending, error])

    const submit = async (text: string) => {
        if (!text.trim() || isSending) return
        setDraft('')
        const ok = await send(text)
        if (!ok) setDraft(text)
    }

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        void submit(draft)
    }

    // Enter sends, Shift+Enter adds a new line.
    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            void submit(draft)
        }
    }

    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label={t('store.chat.open')}
                className="fixed bottom-5 right-5 z-50 flex size-14 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-red-500 text-white shadow-lg transition hover:scale-105 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                <MessageCircle className="size-6" />
            </button>
        )
    }

    return (
        <section
            aria-label={t('store.chat.title')}
            className="fixed inset-x-3 bottom-3 z-50 flex h-[min(560px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[380px]"
        >
            <header className="flex items-center gap-3 bg-gradient-to-r from-amber-400 to-red-500 px-4 py-3 text-white">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/20">
                    <Bot className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="font-bold leading-tight">{t('store.chat.title')}</p>
                    <p className="truncate text-xs text-white/85">{t('store.chat.subtitle')}</p>
                </div>
                {messages.length > 0 && (
                    <button
                        type="button"
                        onClick={reset}
                        aria-label={t('store.chat.reset')}
                        title={t('store.chat.reset')}
                        className="cursor-pointer rounded-md p-1.5 hover:bg-white/20"
                    >
                        <RotateCcw className="size-4" />
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label={t('store.chat.close')}
                    className="cursor-pointer rounded-md p-1.5 hover:bg-white/20"
                >
                    <X className="size-5" />
                </button>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-4" aria-live="polite">
                <ChatBubble message={{ role: 'ASSISTANT', content: t('store.chat.greeting') }} />
                {messages.length === 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                        {SUGGESTION_KEYS.map(key => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => void submit(t(key))}
                                className="cursor-pointer rounded-full border bg-background px-3 py-1.5 text-left text-xs transition-colors hover:border-primary hover:text-primary"
                            >
                                {t(key)}
                            </button>
                        ))}
                    </div>
                )}
                {messages.map((message, index) => (
                    <ChatBubble key={index} message={message} onNavigate={() => setIsOpen(false)} />
                ))}
                {isSending && (
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="size-3.5 animate-spin" />
                        {t('store.chat.thinking')}
                    </p>
                )}
                {error && (
                    <p
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                    >
                        {error}
                    </p>
                )}
            </div>

            <form onSubmit={handleSubmit} className="border-t bg-background p-3">
                <div className="flex items-end gap-2">
                    <textarea
                        value={draft}
                        onChange={event => setDraft(event.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t('store.chat.placeholder')}
                        aria-label={t('store.chat.placeholder')}
                        maxLength={CHAT_MAX_LENGTH}
                        rows={1}
                        className="max-h-28 min-h-10 flex-1 resize-none rounded-lg border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        aria-label={t('store.chat.send')}
                        isDisabled={!draft.trim() || isSending}
                    >
                        <Send />
                    </Button>
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">{t('store.chat.disclaimer')}</p>
            </form>
        </section>
    )
}

interface ChatBubbleProps {
    message: StoreChatMessage
    onNavigate?: () => void
}

function ChatBubble({ message, onNavigate }: ChatBubbleProps) {
    const { t } = useTranslation()
    const isUser = message.role === 'USER'
    return (
        <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
            <div
                className={cn(
                    'max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
                    isUser ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm border bg-background',
                )}
            >
                {isUser
                    ? message.content
                    : splitStoreLinks(message.content).map((segment, index) =>
                          segment.type === 'link' ? (
                              <Link
                                  key={index}
                                  to={segment.value}
                                  onClick={onNavigate}
                                  className="font-medium text-primary underline underline-offset-2"
                              >
                                  {segment.value.startsWith('/store/courses/')
                                      ? t('store.chat.viewCourse')
                                      : t('store.chat.viewCard')}
                              </Link>
                          ) : (
                              <span key={index}>{segment.value}</span>
                          ),
                      )}
            </div>
        </div>
    )
}
