"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "motion/react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api-client"
import type { PaginatedResponse, Transaction } from "@/types"
import { PageHeader } from "@/components/shared/page-header"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import { Skeleton } from "@/components/ui/skeleton"
import { TransactionsSearchBar } from "./components/transactions-search-bar"
import { TransactionsList } from "./components/transactions-list"

function matchesUnifiedSearch(t: Transaction, q: string): boolean {
  if (!q) return true
  const fields = [
    t.description,
    t.original_description,
    t.counterparty_name,
    t.counterparty_account_id,
    t.bank_name,
    t.provider_name,
    t.category_name,
    t.subcategory_name,
    t.account_name,
    t.external_id,
  ]
  return fields.some((f) => f && f.toLowerCase().includes(q))
}

function TransactionsContent() {
  const searchParams = useSearchParams()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const perPage = 25

  useEffect(() => {
    const q = searchParams.get("search")
    const s = searchParams.get("start_date")
    const e = searchParams.get("end_date")
    if (q) setSearch(q)
    if (s) setStartDate(s)
    if (e) setEndDate(e)
  }, [searchParams])

  const trimmedSearch = search.trim()

  // Server-paginated query when no text search is active
  const {
    data: pagedRes,
    isLoading: pagedLoading,
    isFetching: pagedFetching,
    isError: pagedError,
  } = useQuery<PaginatedResponse<Transaction>>({
    queryKey: ["transactions-browse", page, perPage, startDate, endDate],
    enabled: !trimmedSearch,
    placeholderData: keepPreviousData,
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
      })
      if (startDate) params.set("start_date", startDate)
      if (endDate) params.set("end_date", endDate)
      return api.get(`/api/v1/transactions?${params.toString()}`)
    },
  })

  // Unified client-side search across all requested fields (description, counterparty, identifier, bank, provider, category, subcategory)
  const {
    data: searchPoolRes,
    isLoading: searchLoading,
    isFetching: searchFetching,
    isError: searchError,
  } = useQuery<PaginatedResponse<Transaction>>({
    queryKey: ["transactions-search-pool", startDate, endDate],
    enabled: Boolean(trimmedSearch),
    queryFn: () => {
      const params = new URLSearchParams({
        page: "1",
        per_page: "200",
      })
      if (startDate) params.set("start_date", startDate)
      if (endDate) params.set("end_date", endDate)
      return api.get(`/api/v1/transactions?${params.toString()}`)
    },
  })

  const matchedSearchRows = useMemo(() => {
    if (!trimmedSearch) return []
    const q = trimmedSearch.toLowerCase()
    return (searchPoolRes?.data ?? []).filter((t) => matchesUnifiedSearch(t, q))
  }, [searchPoolRes?.data, trimmedSearch])

  const activeRows = useMemo(() => {
    if (!trimmedSearch) return pagedRes?.data ?? []
    const start = (page - 1) * perPage
    return matchedSearchRows.slice(start, start + perPage)
  }, [trimmedSearch, pagedRes?.data, matchedSearchRows, page])

  const totalCount = trimmedSearch
    ? matchedSearchRows.length
    : pagedRes?.total ?? 0

  const isLoading = trimmedSearch ? searchLoading : pagedLoading
  const isFetching = trimmedSearch ? searchFetching : pagedFetching
  const isError = trimmedSearch ? searchError : pagedError

  const handleSearchChange = useCallback((next: string) => {
    setSearch(next)
    setPage(1)
  }, [])

  const handleDateRangeChange = useCallback((nextStart: string, nextEnd: string) => {
    setStartDate(nextStart)
    setEndDate(nextEnd)
    setPage(1)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-5"
    >
      {/* 1. Page Header */}
      <PageHeader
        title="Transactions"
        description="View and explore your complete financial transaction history."
      />

      {/* 2. Search and Date Controls (Only two controls) */}
      <TransactionsSearchBar
        search={search}
        onSearchChange={handleSearchChange}
        startDate={startDate}
        endDate={endDate}
        onDateRangeChange={handleDateRangeChange}
        isFetching={isFetching}
      />

      {/* 3 & 4. Transaction List + Pagination */}
      <TransactionsList
        rows={activeRows}
        isLoading={isLoading}
        isError={isError}
        page={page}
        perPage={perPage}
        total={totalCount}
        searchQuery={search}
        onClearSearch={() => {
          setSearch("")
          setPage(1)
        }}  
        onPageChange={setPage}
        onSelectTransaction={(transaction) => setSelectedTransaction(transaction)}
      />

      {/* 5. Read-Only Transaction Detail Drawer */}
      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <TransactionsContent />
    </Suspense>
  )
}
