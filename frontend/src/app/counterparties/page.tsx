"use client"

import { useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api-client"
import type {
  PaginatedResponse,
  Transaction,
  TransactionFilterOptions,
} from "@/types"
import { isSelfTransfer } from "@/utils/transaction-utils"


import {
  CounterpartyRanking,
  type CounterpartyRankingMode,
} from "./components/counterparty-ranking"
import { CounterpartySearch } from "./components/counterparty-search"
import {
  CounterpartyTable,
  type CounterpartyTableRecord,
} from "./components/counterparty-table"

import { CounterPartiesOverview } from "@/components/sections/counterparties/CounterpartiesOverview"

import { fetchAllPages } from "@/utils/fetch-all-pages"

export default function CounterpartiesPage() {
  const router = useRouter()
  const [ranking, setRanking] = useState<CounterpartyRankingMode>("CONTRIBUTORS")
  const [searchQuery, setSearchQuery] = useState("")
  const [page, setPage] = useState(1)
  // const [range, setRange] = useState<DateRangeValue>({
  //   preset: "ALL",
  //   startDate: "",
  //   endDate: "",
  // })
  
  
  const perPage = 25
  const { data: options, isLoading: optionsLoading } =
    useQuery<TransactionFilterOptions>({
      queryKey: ["transaction-filter-options"],
      queryFn: () => api.get("/api/v1/transactions/filters/options"),
    })

  // Fetch non-internal transactions across history to compute accurate received, taken, and account identifiers per counterparty
  const { data: transactionsResponse, isLoading: transactionsLoading } = useQuery<
    PaginatedResponse<Transaction>
  >({
    queryKey: ["counterparties-all-txns"],
    queryFn: () =>  fetchAllPages<Transaction>((page) => {
      const params = new URLSearchParams({
        page: String(page),
        per_page: "200",
        uncategorized_only: "false",
      });
      return api.get(`/api/v1/transactions?${params}`);
    }),
  })

  const allCounterparties: CounterpartyTableRecord[] = useMemo(() => {
    const byKey = new Map<
      string,
      CounterpartyTableRecord & { idSet: Set<string>; providerSample?: string | null }
    >()

    for (const opt of options?.counterparties ?? []) {
      const key = opt.id || opt.name.toLowerCase()
      byKey.set(key, {
        id: opt.id,
        name: opt.name,
        totalReceived: 0,
        totalTaken: 0,
        identifiers: [],
        idSet: new Set<string>(),
      })
    }

    for (const t of transactionsResponse?.data ?? []) {
      if (t.is_internal || isSelfTransfer(t)) continue
      if (!t.counterparty_name && !t.counterparty_id) continue

      const name = t.counterparty_name || "Unknown Counterparty"
      const key = t.counterparty_id || name.toLowerCase()
      const record = byKey.get(key) ?? {
        id: t.counterparty_id || encodeURIComponent(name.toLowerCase()),
        name,
        totalReceived: 0,
        totalTaken: 0,
        identifiers: [],
        idSet: new Set<string>(),
        providerSample: t.provider_name,
      }

      if (t.type === "INCOME") record.totalReceived += Number(t.amount)
      if (t.type === "EXPENSE") record.totalTaken += Number(t.amount)
      if (t.counterparty_account_id) {
        record.idSet.add(t.counterparty_account_id)
      }
      if (!record.providerSample && t.provider_name) {
        record.providerSample = t.provider_name
      }

      byKey.set(key, record)
    }

    return Array.from(byKey.values()).map(({ idSet, ...rest }) => ({
      ...rest,
      identifiers: Array.from(idSet),
    }))
  }, [options?.counterparties, transactionsResponse?.data])

  const { totalReceivedAll, totalPaidAll } = useMemo(() => {
    let received = 0
    let paid = 0
    for (const cp of allCounterparties) {
      received += cp.totalReceived
      paid += cp.totalTaken
    }
    return { totalReceivedAll: received, totalPaidAll: paid }
  }, [allCounterparties])

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const matching = q
      ? allCounterparties.filter(
          (cp) =>
            cp.name.toLowerCase().includes(q) ||
            cp.identifiers.some((id) => id.toLowerCase().includes(q))
        )
      : allCounterparties

    return [...matching].sort((a, b) =>
      ranking === "CONTRIBUTORS"
        ? b.totalReceived - a.totalReceived
        : b.totalTaken - a.totalTaken
    )
  }, [allCounterparties, searchQuery, ranking])

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * perPage
    return filteredAndSorted.slice(start, start + perPage)
  }, [filteredAndSorted, page])

  const handleRankingChange = (next: CounterpartyRankingMode) => {
    setRanking(next)
    setPage(1)
  }

  const handleSearchChange = useCallback((next: string) => {
    setSearchQuery(next)
    setPage(1)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* 1. Page Header */}
      <CounterPartiesOverview
        totalCounterparties={allCounterparties.length}
        totalReceived={totalReceivedAll}
        totalPaid={totalPaidAll}
        
      />
      {/* 3. Largest Contributors / Largest Debtors Selector */}
      <CounterpartyRanking value={ranking} onChange={handleRankingChange} />

      {/* 4. Unified Search Field */}
      <CounterpartySearch
        value={searchQuery}
        onDebouncedChange={handleSearchChange}
        totalMatches={filteredAndSorted.length}
      />

      {/* 5 & 6. Counterparty Table + Pagination */}
      <CounterpartyTable
        rows={paginatedRows}
        isLoading={optionsLoading || transactionsLoading}
        page={page}
        perPage={perPage}
        total={filteredAndSorted.length}
        onPageChange={setPage}
        onSelectRow={(row) => router.push(`/counterparties/${row.id}`)}
      />
    </motion.div>
  )
}