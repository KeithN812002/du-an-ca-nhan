import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { shopOptionKeys } from '../../shared/hooks/useShopOptions'
import { useShopMutation } from '../../shared/hooks/useShopMutation'
import * as cardSetService from '../services/cardSetService'
import type { CardSetFilterRequest } from '../types'

export const cardSetKeys = {
    all: ['shop-card-set'] as const,
    lists: () => [...cardSetKeys.all, 'list'] as const,
    list: (filters: CardSetFilterRequest, refreshTrigger?: number) =>
        [...cardSetKeys.lists(), filters, refreshTrigger] as const,
}

// A card set change also changes the dropdown shared with the product screens.
const INVALIDATES = [cardSetKeys.lists(), shopOptionKeys.cardSets()] as const

export const useCardSets = (filters: CardSetFilterRequest, refreshTrigger?: number) =>
    useQuery({
        queryKey: cardSetKeys.list(filters, refreshTrigger),
        queryFn: () => cardSetService.searchCardSets(filters),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
    })

export const useCreateCardSet = () =>
    useShopMutation(cardSetService.createCardSet, 'shop.cardSet.messages.createSuccess', INVALIDATES)

export const useUpdateCardSet = () =>
    useShopMutation(cardSetService.updateCardSet, 'shop.cardSet.messages.updateSuccess', INVALIDATES)

export const useDeleteCardSet = () =>
    useShopMutation(cardSetService.deleteCardSet, 'shop.cardSet.messages.deleteSuccess', INVALIDATES)

export * from './useCardSetFilters'
export * from './useCardSetMutations'
export * from './useCardSetPage'
