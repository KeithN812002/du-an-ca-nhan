import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { redirectToKeycloakLogin } from '@/config/env'
import { clearAuthData, getAccessToken, getForceLogoutStart, setPostLoginRedirect } from '@/lib/storage'
import { STORE_BASE_PATH } from '../constants'
import { storeKeys } from '../storeKeys'

const SESSION_CHANGED_EVENT = 'store-session-changed'

const subscribe = (onChange: () => void) => {
    // `storage`: another tab logged in/out. `auth-token-refreshed`: axios swapped the token.
    window.addEventListener('storage', onChange)
    window.addEventListener('auth-token-refreshed', onChange)
    window.addEventListener(SESSION_CHANGED_EVENT, onChange)
    return () => {
        window.removeEventListener('storage', onChange)
        window.removeEventListener('auth-token-refreshed', onChange)
        window.removeEventListener(SESSION_CHANGED_EVENT, onChange)
    }
}

const getSnapshot = () => !!getAccessToken()

/**
 * Customer session for the public storefront. The storefront runs without `AuthProvider`
 * (which would force a Keycloak login), so the session is simply "is there an access token".
 */
export function useStoreSession() {
    const isLoggedIn = useSyncExternalStore(subscribe, getSnapshot)
    const router = useRouter()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    /** Sends the user to Keycloak and brings them back to `returnPath` (default: current page). */
    const login = useCallback(
        (returnPath?: string) => {
            setPostLoginRedirect(returnPath ?? router.state.location.pathname)
            redirectToKeycloakLogin()
        },
        [router],
    )

    // Local logout only: the Keycloak SSO session is left alone (documented assumption).
    const logout = useCallback(() => {
        clearAuthData()
        queryClient.removeQueries({ queryKey: storeKeys.my() })
        window.dispatchEvent(new Event(SESSION_CHANGED_EVENT))
        void navigate({ to: STORE_BASE_PATH })
    }, [navigate, queryClient])

    return { isLoggedIn, login, logout }
}

/**
 * Mount once in the storefront layout. The axios layer flags a dead session with a
 * forced-logout countdown that only `AuthProvider` acts on; on the public storefront that
 * means "drop the stale tokens" so customer pages fall back to the login prompt.
 */
export function useExpiredSessionGuard() {
    const queryClient = useQueryClient()

    useEffect(() => {
        const dropSession = () => {
            clearAuthData()
            queryClient.removeQueries({ queryKey: storeKeys.my() })
            window.dispatchEvent(new Event(SESSION_CHANGED_EVENT))
        }

        if (getForceLogoutStart()) dropSession()
        window.addEventListener('force-logout-countdown-start', dropSession)
        return () => window.removeEventListener('force-logout-countdown-start', dropSession)
    }, [queryClient])
}
