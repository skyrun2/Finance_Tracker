"use client"

import { useMemo } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  fetchTransactionSearchPool,
  fetchTransactionsPage,
} from "@/features/transactions/services/transaction-service"
import { isTransactionMatchingSearch } from "@/utils/transaction-utils"

interface UseTransactionsParams {
  page: number
  perPage: number
  search: string
  startDate: string
  endDate: string
}

export function useTransactions({
  page,
  perPage,
  search,
  startDate,
  endDate,
}: UseTransactionsParams) {
  const trimmedSearch = search.trim()

  // Server-paginated query when no text search is active
  const {
    data: pagedResponse,
    isLoading: isPagedLoading,
    isFetching: isPagedFetching,
    isError: isPagedError,
  } = useQuery({
    queryKey: ["transactions-browse", page, perPage, startDate, endDate],
    enabled: !trimmedSearch,
    placeholderData: keepPreviousData,
    queryFn: () =>
      fetchTransactionsPage({ page, perPage, startDate, endDate }),
  })

  // Unified client-side search across description, counterparty, identifier, bank, provider, category and subcategory
  const {
    data: searchPoolResponse,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    isError: isSearchError,
  } = useQuery({
    queryKey: ["transactions-search-pool", startDate, endDate],
    enabled: Boolean(trimmedSearch),
    queryFn: () => fetchTransactionSearchPool({ startDate, endDate }),
  })

  const matchedSearchRows = useMemo(() => {
    if (!trimmedSearch) return []
    const query = trimmedSearch.toLowerCase()
    return (searchPoolResponse?.data ?? []).filter((transaction) =>
      isTransactionMatchingSearch(transaction, query)
    )
  }, [searchPoolResponse?.data, trimmedSearch])

  const activeRows = useMemo(() => {
    if (!trimmedSearch) return pagedResponse?.data ?? []
    const start = (page - 1) * perPage
    return matchedSearchRows.slice(start, start + perPage)
  }, [trimmedSearch, pagedResponse?.data, matchedSearchRows, page, perPage])

  const totalCount = trimmedSearch
    ? matchedSearchRows.length
    : pagedResponse?.total ?? 0

  return {
    activeRows,
    totalCount,
    isLoading: trimmedSearch ? isSearchLoading : isPagedLoading,
    isFetching: trimmedSearch ? isSearchFetching : isPagedFetching,
    isError: trimmedSearch ? isSearchError : isPagedError,
  }
}