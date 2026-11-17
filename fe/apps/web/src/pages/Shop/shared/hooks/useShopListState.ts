import { useCallback, useMemo, useState } from 'react'
import { useForm, type DefaultValues, type FieldValues, type UseFormReturn } from 'react-hook-form'
import type { UseQueryResult } from '@tanstack/react-query'
import type { DataTableSorting } from '@workspace/ui/components/DataTable'
import { usePageSkeleton } from '@/hooks'
import { hasActiveFilters, keepPageSize, keepTableState } from '@/utils/filter.utils'
import type { PaginatedResponse, PagingBase } from '@/types/api.types'
import { DEFAULT_PAGE_SIZE } from '../api'

export interface ShopTableState {
    pageNumber: number
    pageSize: number
    sorting: DataTableSorting | null
    onPageChange: (page: number) => void
    onPageSizeChange: (size: number) => void
    onSortChange: (sorting: DataTableSorting | null) => void
}

export interface ShopListConfig<F extends PagingBase, V extends FieldValues> {
    defaultFilters: F
    defaultFormValues: V
    /** Maps the filter form to the request fields it owns. Must be a stable (module level) function. */
    toFilters: (form: V) => Partial<F>
}

export interface ShopListState<F extends PagingBase, V extends FieldValues> {
    filters: F
    refreshTrigger: number
    methods: UseFormReturn<V>
    hasActiveFilter: boolean
    onSearch: (form: V) => void
    onReset: () => void
    table: ShopTableState
}

/** Filter form + paging + sorting state shared by every back-office list screen. */
export const useShopListState = <F extends PagingBase, V extends FieldValues>({
    defaultFilters,
    defaultFormValues,
    toFilters,
}: ShopListConfig<F, V>): ShopListState<F, V> => {
    const [filters, setFilters] = useState<F>(defaultFilters)
    const [refreshTrigger, setRefreshTrigger] = useState(0)
    const methods = useForm<V>({ defaultValues: defaultFormValues as DefaultValues<V> })
    const { reset } = methods

    const onSearch = useCallback(
        (form: V) => {
            setFilters(prev => keepTableState(prev, { ...prev, ...toFilters(form), pageNumber: 1 }))
            setRefreshTrigger(value => value + 1)
        },
        [toFilters],
    )

    const onReset = useCallback(() => {
        reset(defaultFormValues as DefaultValues<V>)
        setFilters(prev => keepPageSize(prev, defaultFilters))
        setRefreshTrigger(value => value + 1)
    }, [reset, defaultFormValues, defaultFilters])

    const pageNumber = filters.pageNumber || 1
    const pageSize = filters.pageSize || DEFAULT_PAGE_SIZE

    const sorting = useMemo<DataTableSorting | null>(() => {
        if (!filters.fieldName) return null
        return {
            sortBy: filters.fieldName,
            sortDirection: filters.sortType?.toLowerCase() === 'asc' ? 'asc' : 'desc',
        }
    }, [filters.fieldName, filters.sortType])

    const onPageChange = useCallback((page: number) => setFilters(prev => ({ ...prev, pageNumber: page })), [])

    const onPageSizeChange = useCallback(
        (size: number) => setFilters(prev => ({ ...prev, pageSize: size, pageNumber: 1 })),
        [],
    )

    const onSortChange = useCallback(
        (next: DataTableSorting | null) =>
            setFilters(prev => ({
                ...prev,
                fieldName: next?.sortBy,
                sortType: next?.sortDirection ? next.sortDirection.toUpperCase() : undefined,
                pageNumber: 1,
            })),
        [],
    )

    const table = useMemo<ShopTableState>(
        () => ({ pageNumber, pageSize, sorting, onPageChange, onPageSizeChange, onSortChange }),
        [pageNumber, pageSize, sorting, onPageChange, onPageSizeChange, onSortChange],
    )

    return {
        filters,
        refreshTrigger,
        methods,
        hasActiveFilter: hasActiveFilters(filters, defaultFilters),
        onSearch,
        onReset,
        table,
    }
}

export interface ShopTableProps<T> extends ShopTableState {
    rows: T[]
    startIndex: number
    isLoading: boolean
    isError: boolean
    hasActiveFilter: boolean
    totalItems: number
    totalPages: number
}

/** Turns a list query + list state into the props every `ShopDataTable` needs, plus the page skeleton flag. */
export const useShopListView = <T>(
    query: UseQueryResult<PaginatedResponse<T>>,
    list: Pick<ShopListState<PagingBase, FieldValues>, 'hasActiveFilter' | 'table'>,
) => {
    const { data, isLoading, isFetching, isError } = query
    const { showFullSkeleton } = usePageSkeleton(isLoading, !!data)
    const { table, hasActiveFilter } = list
    const { pageNumber, pageSize } = table

    const tableProps = useMemo<ShopTableProps<T>>(
        () => ({
            ...table,
            rows: data?.items ?? [],
            startIndex: (pageNumber - 1) * pageSize,
            isLoading: isLoading || isFetching,
            isError,
            hasActiveFilter,
            totalItems: data?.total ?? 0,
            totalPages: data?.totalPages ?? 0,
        }),
        [table, data, pageNumber, pageSize, isLoading, isFetching, isError, hasActiveFilter],
    )

    return { showFullSkeleton, isFetching, tableProps }
}
