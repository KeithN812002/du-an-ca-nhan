import { useMemo } from 'react'
import type { ActionDef } from '@workspace/ui/components/DataTable'
import { usePermissionAction } from '@/hooks/usePermissionAction'

/** A row action guarded by the FUNCTION `button_action` of the active MENU. No `permission` = always shown. */
export type PermittedAction<T extends { id: string }> = ActionDef<T> & { permission?: string }

/** Row actions the current user may perform. Pass a memoised list. */
export const usePermittedActions = <T extends { id: string }>(actions: PermittedAction<T>[]): ActionDef<T>[] => {
    const { checkPermission } = usePermissionAction()
    return useMemo(
        () => actions.filter(action => !action.permission || checkPermission(action.permission)),
        [actions, checkPermission],
    )
}
