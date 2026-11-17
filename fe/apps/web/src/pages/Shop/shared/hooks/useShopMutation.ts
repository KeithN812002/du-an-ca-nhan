import { useMutation, type QueryKey } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import type { ParseKeys } from 'i18next'
import { toast } from '@workspace/ui/components/Sonner'

/**
 * Mutation with the shop conventions: success toast, and the global MutationCache invalidates `invalidates`
 * (errors are toasted centrally).
 */
export const useShopMutation = <TVariables>(
    mutationFn: (variables: TVariables) => Promise<void>,
    successMessageKey: ParseKeys,
    invalidates: readonly QueryKey[],
) => {
    const { t } = useTranslation()

    return useMutation({
        mutationFn,
        onSuccess: () => {
            toast.success({ title: t('common.success'), description: t(successMessageKey) })
        },
        meta: { invalidates },
    })
}
