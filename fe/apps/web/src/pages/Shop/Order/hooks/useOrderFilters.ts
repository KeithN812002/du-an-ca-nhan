import { DEFAULT_PAGE_SIZE } from '../../shared/api'
import { useShopListState } from '../../shared/hooks/useShopListState'
import type { OrderStatus, PaymentMethod, PaymentStatus } from '../../shared/types'
import type { OrderFilterRequest } from '../types'

export interface OrderFilterForm {
    keyword: string
    status: OrderStatus[]
    paymentStatus: PaymentStatus[]
    paymentMethod: PaymentMethod | ''
    createdDateRange: { start?: string; end?: string }
}

/** Newest orders first. */
export const DEFAULT_ORDER_FILTERS: OrderFilterRequest = {
    pageNumber: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    fieldName: 'createdDate',
    sortType: 'DESC',
    keyword: '',
    status: [],
    paymentStatus: [],
    paymentMethod: undefined,
    createdDateFrom: '',
    createdDateTo: '',
}

const DEFAULT_ORDER_FILTER_FORM: OrderFilterForm = {
    keyword: '',
    status: [],
    paymentStatus: [],
    paymentMethod: '',
    createdDateRange: { start: undefined, end: undefined },
}

const toFilters = (form: OrderFilterForm): Partial<OrderFilterRequest> => ({
    keyword: form.keyword,
    status: form.status,
    paymentStatus: form.paymentStatus,
    paymentMethod: form.paymentMethod || undefined,
    createdDateFrom: form.createdDateRange?.start ? `${form.createdDateRange.start}T00:00:00` : '',
    createdDateTo: form.createdDateRange?.end ? `${form.createdDateRange.end}T23:59:59` : '',
})

export const useOrderFilters = () =>
    useShopListState<OrderFilterRequest, OrderFilterForm>({
        defaultFilters: DEFAULT_ORDER_FILTERS,
        defaultFormValues: DEFAULT_ORDER_FILTER_FORM,
        toFilters,
    })
