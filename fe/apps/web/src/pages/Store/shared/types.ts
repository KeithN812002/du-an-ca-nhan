import type {
    CARD_CONDITIONS,
    CARD_LANGUAGES,
    CARD_RARITIES,
    COURSE_LEVELS,
    LESSON_TYPES,
    ORDER_ITEM_TYPES,
    ORDER_STATUSES,
    PAYMENT_METHODS,
    PAYMENT_STATUSES,
    PRODUCT_TYPES,
    SEALED_TYPES,
} from './constants'

export type ProductType = (typeof PRODUCT_TYPES)[number]
export type CardRarity = (typeof CARD_RARITIES)[number]
export type SealedType = (typeof SEALED_TYPES)[number]
export type CardCondition = (typeof CARD_CONDITIONS)[number]
export type CardLanguage = (typeof CARD_LANGUAGES)[number]
export type CourseLevel = (typeof COURSE_LEVELS)[number]
export type LessonType = (typeof LESSON_TYPES)[number]
export type OrderStatus = (typeof ORDER_STATUSES)[number]
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]
export type OrderItemType = (typeof ORDER_ITEM_TYPES)[number]

// ---- Public API (P-01..P-06) ----

export interface StoreCardSet {
    id: string
    code: string
    name: string
    series?: string | null
    logoUrl?: string | null
}

export interface StoreProduct {
    id: string
    code: string
    productType: ProductType
    name: string
    cardNumber?: string | null
    rarity?: CardRarity | null
    sealedType?: SealedType | null
    imageUrl?: string | null
    cardSetName?: string | null
    minPrice: number
    inStock: boolean
}

export interface StoreSku {
    id: string
    cardCondition: CardCondition
    language: CardLanguage
    price: number
    /** Server caps this at 10 (see spec NFR), so treat 10 as "10 or more". */
    stockQty: number
    inStock: boolean
}

export interface StoreProductDetail extends StoreProduct {
    description?: string | null
    cardSetCode?: string | null
    skus: StoreSku[]
}

export interface StoreCourse {
    id: string
    code: string
    title: string
    slug: string
    summary?: string | null
    level: CourseLevel
    price: number
    listPrice?: number | null
    thumbnailUrl?: string | null
    instructorName?: string | null
    lessonCount: number
    totalMinutes: number
}

export interface StoreLesson {
    id: string
    title: string
    lessonType: LessonType
    durationMinutes: number
    isPreview: boolean
    /** Public API only returns content for preview lessons (BR-19). */
    videoUrl?: string | null
    content?: string | null
}

export interface StoreSection {
    id?: string
    title: string
    lessons: StoreLesson[]
}

export interface StoreCourseDetail extends StoreCourse {
    description?: string | null
    sections: StoreSection[]
}

// ---- Customer API (M-01..M-09) ----

export interface CheckoutItemRequest {
    itemType: OrderItemType
    skuId?: string
    courseId?: string
    quantity: number
}

export interface CheckoutRequest {
    receiverName: string
    phone: string
    email: string
    shippingAddress?: string
    note?: string
    paymentMethod: PaymentMethod
    items: CheckoutItemRequest[]
}

export interface MyOrder {
    id: string
    code: string
    receiverName: string
    phone: string
    paymentMethod: PaymentMethod
    paymentStatus: PaymentStatus
    status: OrderStatus
    total: number
    itemCount: number
    createdDate: string
}

export interface OrderItem {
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

export interface OrderHistory {
    action: string
    source: string
    fromStatus?: OrderStatus | null
    toStatus: OrderStatus
    note?: string | null
    createdDate: string
}

export interface BankTransfer {
    bankCode: string
    accountNo: string
    accountName: string
    amount: number
    transferContent: string
    qrUrl: string
}

export interface StoreOrderDetail extends MyOrder {
    email: string
    shippingAddress?: string | null
    note?: string | null
    paidAt?: string | null
    hasPhysical: boolean
    subtotal: number
    shippingFee: number
    cancelReason?: string | null
    items: OrderItem[]
    histories: OrderHistory[]
    bankTransfer?: BankTransfer | null
}

export interface MyCourse {
    courseId: string
    title: string
    slug: string
    thumbnailUrl?: string | null
    instructorName?: string | null
    lessonCount: number
    completedCount: number
    progressPercent: number
    enrolledAt: string
}

export interface LearnData {
    course: StoreCourseDetail
    completedLessonIds: string[]
    progressPercent: number
}

export interface EnrollmentStatus {
    enrolled: boolean
}

// ---- Query params ----

export interface ProductSearchParams {
    keyword?: string
    productType?: ProductType
    cardSetId?: string
    rarity?: CardRarity[]
    cardCondition?: CardCondition[]
    language?: CardLanguage[]
    priceFrom?: number
    priceTo?: number
    inStock?: boolean
    featured?: boolean
    fieldName?: ProductSortField
    sortType?: SortDirection
    pageNumber?: number
    pageSize?: number
}

export interface CourseSearchParams {
    keyword?: string
    level?: CourseLevel[]
    free?: boolean
    featured?: boolean
    pageNumber?: number
    pageSize?: number
}

export interface MyOrderSearchParams {
    status?: OrderStatus[]
    pageNumber?: number
    pageSize?: number
}

export type ProductSortField = 'createdDate' | 'name' | 'minPrice'
export type SortDirection = 'asc' | 'desc'

export type StoreChatRole = 'USER' | 'ASSISTANT'

export interface StoreChatMessage {
    role: StoreChatRole
    content: string
}

export interface StoreChatRequest {
    messages: StoreChatMessage[]
    language: string
}
