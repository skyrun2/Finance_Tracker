"use client"

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  fetchCounterpartyHistory,
  fetchTransactionFilterOptions,
} from "@/features/counterparties/services/counterparty-service"
import type { CounterpartyAccountStat } from "@/features/counterparties/components/counterparty-account-list"
import {
  isRangeComplete,
  type DateRangeValue,
} from "@/components/shared/date-range-picker"
import { formatDate } from "@/utils/format-utils"
import {
  getCounterpartyAccountKey,
  isSelfTransfer,
} from "@/utils/transaction-utils"

interface UseCounterpartyDetailParams {
  counterpartyId: string
  range: DateRangeValue
  selectedAccountKey: string | null
  page: number
  perPage: number
}

export function useCounterpartyDetail({
  counterpartyId,
  range,
  selectedAccountKey,
  page,
  perPage,
}: UseCounterpartyDetailParams) {
  const decodedParam = decodeURIComponent(counterpartyId)

  const { data: options } = useQuery({
    queryKey: ["transaction-filter-options"],
    queryFn: fetchTransactionFilterOptions,
  })

  const counterparty = useMemo(
    () =>
      options?.counterparties.find(
        (c) =>
          c.id === decodedParam ||
          c.name.toLowerCase() === decodedParam.toLowerCase() ||
          c.name.toLowerCase().replace(/\s+/g, "-") === decodedParam.toLowerCase()
      ),
    [options?.counterparties, decodedParam]
  )

  const counterpartyName = counterparty?.name ?? decodedParam
  const isRangeReady = isRangeComplete(range)

  // Full external history keeps zero-activity accounts visible in narrow ranges
  const { data: allHistoryResponse, isLoading } = useQuery({
    queryKey: ["counterparty-all-history", counterpartyName],
    enabled: Boolean(counterpartyName),
    queryFn: () => fetchCounterpartyHistory(counterpartyId),
  })

  const allExternalTransactions = useMemo(
    () =>
      (allHistoryResponse?.data ?? []).filter(
        (t) => !t.is_internal && !isSelfTransfer(t)
      ),
    [allHistoryResponse?.data]
  )

  const rangedTransactions = useMemo(() => {
    if (!isRangeReady) return []
    return allExternalTransactions.filter((t) => {
      const day = t.transaction_date.slice(0, 10)
      if (range.startDate && day < range.startDate) return false
      if (range.endDate && day > range.endDate) return false
      return true
    })
  }, [allExternalTransactions, range.startDate, range.endDate, isRangeReady])

  const { totalReceived, totalPaid } = useMemo(() => {
    let received = 0
    let paid = 0
    for (const t of rangedTransactions) {
      if (t.type === "INCOME") received += Number(t.amount)
      if (t.type === "EXPENSE") paid += Number(t.amount)
    }
    return { totalReceived: received, totalPaid: paid }
  }, [rangedTransactions])

  // Associated accounts across full history so zero-activity accounts stay visible
  const associatedAccounts: CounterpartyAccountStat[] = useMemo(() => {
    const stats = new Map<string, CounterpartyAccountStat>()

    for (const t of allExternalTransactions) {
      const key = getCounterpartyAccountKey(t)
      if (!stats.has(key)) {
        const label = t.bank_name || t.provider_name || "Primary Account"
        const identifier = t.counterparty_account_id || "Primary Account"
        stats.set(key, {
          key,
          label,
          identifier,
          totalReceived: 0,
          totalPaid: 0,
          count: 0,
        })
      }
    }

    for (const t of rangedTransactions) {
      const key = getCounterpartyAccountKey(t)
      const stat = stats.get(key)
      if (!stat) continue
      stat.count += 1
      if (t.type === "INCOME") stat.totalReceived += Number(t.amount)
      if (t.type === "EXPENSE") stat.totalPaid += Number(t.amount)
    }

    return Array.from(stats.values()).sort(
      (a, b) => b.totalReceived + b.totalPaid - (a.totalReceived + a.totalPaid)
    )
  }, [allExternalTransactions, rangedTransactions])

  const filteredTransactions = useMemo(() => {
    if (!selectedAccountKey) return rangedTransactions
    return rangedTransactions.filter(
      (t) => getCounterpartyAccountKey(t) === selectedAccountKey
    )
  }, [rangedTransactions, selectedAccountKey])

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * perPage
    return filteredTransactions.slice(start, start + perPage)
  }, [filteredTransactions, page, perPage])

  const periodLabel =
    range.startDate && range.endDate
      ? `${formatDate(range.startDate)} – ${formatDate(range.endDate)}`
      : "All Time"

  return {
    counterpartyName,
    isLoading,
    rangedTransactions,
    totalReceived,
    totalPaid,
    associatedAccounts,
    filteredTransactions,
    paginatedRows,
    periodLabel,
  }
}