"use client"

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  fetchAllTransactions,
  fetchTransactionFilterOptions,
} from "@/features/counterparties/services/counterparty-service"
import type { CounterpartyRankingMode } from "@/features/counterparties/components/counterparty-ranking"
import type { CounterpartyTableRecord } from "@/features/counterparties/components/counterparty-table"
import { isSelfTransfer } from "@/utils/transaction-utils"

interface UseCounterpartiesParams {
  ranking: CounterpartyRankingMode
  searchQuery: string
  page: number
  perPage: number
}

export function useCounterparties({
  ranking,
  searchQuery,
  page,
  perPage,
}: UseCounterpartiesParams) {
  const { data: options, isLoading: isOptionsLoading } = useQuery({
    queryKey: ["transaction-filter-options"],
    queryFn: fetchTransactionFilterOptions,
  })

  const { data: transactionsResponse, isLoading: isTransactionsLoading } =
    useQuery({
      queryKey: ["counterparties-all-txns"],
      queryFn: fetchAllTransactions,
    })

  const allCounterparties: CounterpartyTableRecord[] = useMemo(() => {
    const byKey = new Map<
      string,
      CounterpartyTableRecord & {
        idSet: Set<string>
        providerSample?: string | null
      }
    >()

    for (const option of options?.counterparties ?? []) {
      const key = option.id || option.name.toLowerCase()
      byKey.set(key, {
        id: option.id,
        name: option.name,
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
    for (const counterparty of allCounterparties) {
      received += counterparty.totalReceived
      paid += counterparty.totalTaken
    }
    return { totalReceivedAll: received, totalPaidAll: paid }
  }, [allCounterparties])

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const matching = query
      ? allCounterparties.filter(
          (counterparty) =>
            counterparty.name.toLowerCase().includes(query) ||
            counterparty.identifiers.some((identifier) =>
              identifier.toLowerCase().includes(query)
            )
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
  }, [filteredAndSorted, page, perPage])

  return {
    isLoading: isOptionsLoading || isTransactionsLoading,
    totalCounterparties: allCounterparties.length,
    totalReceivedAll,
    totalPaidAll,
    filteredCount: filteredAndSorted.length,
    paginatedRows,
  }
}