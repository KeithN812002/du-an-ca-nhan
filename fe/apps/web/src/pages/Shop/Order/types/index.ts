import type { PagingBase } from '@/types/api.types'
import type {
    OrderAction,
    OrderItemType,
    OrderSource,
    OrderStatus,
    PaymentMethod,
    PaymentStatus,
} from '../../shared/types'

export interface OrderFilterRequest extends PagingBase {
    keyword?: string
    status?: OrderStatus[]
    paymentStatus?: PaymentStatus[]
    paymentMethod?: PaymentMethod
    createdDateFrom?: string
    createdDateTo?: string
}

export interface OrderResponse {
    id: string
    code: string
    customerUsername: string
    receiverName: string
    phone: string
    paymentMethod: PaymentMethod
    paymentStatus: PaymentStatus
    status: OrderStatus
    total: number
    itemCount: number
    createdDate: string
}

export interface OrderItemResponse {
    id: string
    itemType: OrderItemType
    skuId?: string | null
    courseId?: string | null
    itemName: string
    itemDetail?: string | null
    imageUrl?: string | null
    unitPrice: number
    quantity: number
    lineTotal: number
}

export interface OrderHistoryResponse {
    action: OrderAction
    source: OrderSource
    fromStatus?: OrderStatus | null
    toStatus: OrderStatus
    note?: string | null
    createdBy?: string | null
    createdDate: string
}

export interface OrderDetailResponse extends OrderResponse {
    email: string
    shippingAddress?: string | null
    note?: string | null
    paidAt?: string | null
    hasPhysical: boolean
    subtotal: number
    shippingFee: number
    cancelReason?: string | null
    items: OrderItemResponse[]
    histories: OrderHistoryResponse[]
}

export interface OrderCancelRequest {
    id: string
    reason: string
}

export const CANCEL_REASON_MAX = 500

/** Which transition buttons the order state machine currently allows. */
export interface OrderActionAvailability {
    confirm: boolean
    confirmPayment: boolean
    ship: boolean
    complete: boolean
    cancel: boolean
}

export const resolveOrderActions = (
    order: Pick<OrderDetailResponse, 'status' | 'paymentStatus' | 'paymentMethod' | 'hasPhysical'>,
): OrderActionAvailability => {
    const isOpen = order.status === 'PENDING' || order.status === 'CONFIRMED'
    return {
        confirm: order.status === 'PENDING' && order.paymentMethod === 'COD',
        confirmPayment: isOpen && order.paymentStatus === 'UNPAID',
        ship: order.status === 'CONFIRMED' && order.hasPhysical,
        complete: order.status === 'SHIPPING',
        cancel: isOpen,
    }
}
