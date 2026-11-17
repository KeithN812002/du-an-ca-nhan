import { useCallback, useMemo } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useMenuRoute } from '@/hooks'
import type { MenuItem } from '@/types/menu.types'
import { NEW_RECORD_ID } from '../types'

const lastSegment = (pathname: string): string => {
    const segment = pathname.replace(/\/+$/, '').split('/').pop() ?? ''
    try {
        return decodeURIComponent(segment)
    } catch {
        return segment
    }
}

/**
 * Context of a detail PAGE (`/shop/xxx/{id}`): the record id taken from the URL, create mode (`new`),
 * the parent MENU code that owns its FUNCTION permissions, and the way back to that MENU.
 */
export const useShopDetail = (menuItem: MenuItem) => {
    const pathname = useRouterState({ select: state => state.location.pathname })
    const { navigateToParentMenu } = useMenuRoute()

    const id = useMemo(() => lastSegment(pathname), [pathname])
    const goBack = useCallback(() => navigateToParentMenu(pathname), [navigateToParentMenu, pathname])

    return { id, isNew: id === NEW_RECORD_ID, parentMenuCode: menuItem.ParentCode, goBack }
}
