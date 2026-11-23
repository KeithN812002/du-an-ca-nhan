import { useEffect, useRef, type ReactNode } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useExpiredSessionGuard } from '../hooks/useStoreSession'
import { StoreBackdrop } from './StoreBackdrop'
import { StoreChatWidget } from './StoreChatWidget'
import { StoreFooter } from './StoreFooter'
import { StoreHeader } from './StoreHeader'

interface StoreLayoutProps {
    children: ReactNode
}

/**
 * Storefront shell. The app shell locks `html/body` to the viewport (`overflow: hidden`), so
 * the storefront scrolls inside its own full-height container.
 */
export function StoreLayout({ children }: StoreLayoutProps) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const pathname = useRouterState({ select: state => state.location.pathname })
    useExpiredSessionGuard()

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: 0 })
    }, [pathname])

    return (
        <div ref={scrollRef} className="isolate flex h-dvh flex-col overflow-y-auto bg-background text-foreground">
            <StoreBackdrop />
            <StoreHeader />
            <main className="flex-1 py-6">{children}</main>
            <StoreFooter />
            <StoreChatWidget />
        </div>
    )
}
