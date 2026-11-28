"use client"

import { use, useEffect, useMemo, useState } from "react"
import { motion } from "motion/react"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api-client"
import type {
  DashboardSummary,
  PaginatedResponse,
  Transaction,
  TransactionFilterOptions,
} from "@/types"
import { naira } from "@/constants/app-constants"; import { formatCurrency, formatDate, formatDateTime } from "@/utils/format-utils"
import { isSelfTransfer } from "@/utils/transaction-utils"
import {
  DateRangePicker,
  isRangeComplete,
  type DateRangeValue,
} from "@/components/shared/date-range-picker"
import { DataTable, type DataColumn } from "@/components/shared/data-table"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import { useVisibility } from "@/hooks/use-visibility"
import { CounterpartyDetailsHeader } from "../components/counterparty-details-header"
import { CounterpartyFinancialSummary } from "../components/counterparty-financial-summary"
import { CounterpartyActivityChart } from "../components/counterparty-activity-chart"
import {
  CounterpartyAccountList,
  type CounterpartyAccountStat,
} from "../components/counterparty-account-list"
import { CounterpartyAccountBarChart } from "../components/counterparty-account-bar-chart"
import { CounterpartyOverview } from "@/components/sections/counterparties/CounterpartyOverview"
import { CounterpartyTransactions } from "@/components/sections/counterparties/CounterpartyTransactions"
import { fetchAllPages } from "@/utils/fetch-all-pages"

const BUSINESS_PATTERN =
  /\b(ltd|limited|plc|inc|corp|enterprise|enterprises|technologies|tech|ventures|services|global|nigeria|store|mart|supermarket|amazon|jumia|konga|paystack|flutterwave)\b/i

function resolveAccountKey(t: Transaction): string { 
  return (
    t.counterparty_account_id ||
    `${t.bank_name || t.provider_name || "Primary Account"}`
  )
}

export default function CounterpartyDetailPage({
  params,
}: {
  params: Promise<{ counterpartyId: string }>
}) {
  const { counterpartyId } = use(params)
  const decodedParam = decodeURIComponent(counterpartyId)
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  const [range, setRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  })
  const [selectedAccountKey, setSelectedAccountKey] = useState<string | null>(
    null
  )
  const [page, setPage] = useState(1)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)

  const { data: options } = useQuery<TransactionFilterOptions>({
    queryKey: ["transaction-filter-options"],
    queryFn: () => api.get("/api/v1/transactions/filters/options"),
  })

  const { data: baseSummary } = useQuery<DashboardSummary>({
    queryKey: ["dashboard-base-summary"],
    queryFn: () => api.get("/api/v1/dashboard/summary"),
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
  const rangeReady = isRangeComplete(range)

  // Fetch all external transactions for this counterparty across history to keep zero-activity accounts visible
  const { data: allHistoryRes, isLoading } = useQuery<
    PaginatedResponse<Transaction>
  >({
    queryKey: ["counterparty-all-history", counterpartyName],
    enabled: Boolean(counterpartyName),
    queryFn: () => fetchAllPages<Transaction>((page)=>{
      const params = new URLSearchParams({
        counterparty_id: encodeURIComponent(counterpartyId),
        page: String(page),
        per_page: "200",
      });
      return api.get(`/api/v1/transactions?${params}`)
    }),
  })

  useEffect(()=>{
    console.log({allHistoryRes});
    
  },[allHistoryRes])

  const allExternalTransactions = useMemo(
    () =>
      (allHistoryRes?.data ?? []).filter(
        (t) => !t.is_internal && !isSelfTransfer(t)
      ),
    [allHistoryRes?.data]
  )

  // Filter transactions by the shared date range
  const rangedTransactions = useMemo(() => {
    if (!rangeReady) return []
    return allExternalTransactions.filter((t) => {
      const day = t.transaction_date.slice(0, 10)
      if (range.startDate && day < range.startDate) return false
      if (range.endDate && day > range.endDate) return false
      return true
    })
  }, [allExternalTransactions, range.startDate, range.endDate, rangeReady])

  const { totalReceived, totalPaid } = useMemo(() => {
    let rec = 0
    let paid = 0
    for (const t of rangedTransactions) {
      if (t.type === "INCOME") rec += Number(t.amount)
      if (t.type === "EXPENSE") paid += Number(t.amount)
    }
    return { totalReceived: rec, totalPaid: paid }
  }, [rangedTransactions])

  // Build associated accounts list across full history so zero-activity accounts in a narrow range stay visible
  const associatedAccounts: CounterpartyAccountStat[] = useMemo(() => {
    const map = new Map<string, CounterpartyAccountStat>()
    
    for (const t of allExternalTransactions) {
      const key = resolveAccountKey(t)
      if (!map.has(key)) {
        const label = t.bank_name || t.provider_name || "Primary Account"
        const identifier = t.counterparty_account_id || "Primary Account"
        map.set(key, {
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
      const key = resolveAccountKey(t)
      const stat = map.get(key)
      if (!stat) continue
      stat.count += 1
      if (t.type === "INCOME") stat.totalReceived += Number(t.amount)
      if (t.type === "EXPENSE") stat.totalPaid += Number(t.amount)
    }

    return Array.from(map.values()).sort(
      (a, b) => b.totalReceived + b.totalPaid - (a.totalReceived + a.totalPaid)
    )
  }, [allExternalTransactions, rangedTransactions, counterpartyName])

  const filteredTransactions = useMemo(() => {
    if (!selectedAccountKey) return rangedTransactions
    return rangedTransactions.filter(
      (t) => resolveAccountKey(t) === selectedAccountKey
    )
  }, [rangedTransactions, selectedAccountKey])

  const perPage = 25
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * perPage
    return filteredTransactions.slice(start, start + perPage)
  }, [filteredTransactions, page])

  const periodLabel =
    range.startDate && range.endDate
      ? `${formatDate(range.startDate)} – ${formatDate(range.endDate)}`
      : "All Time"

  
  const handleRangeChange = (next: DateRangeValue) => {
    setRange(next)
    setPage(1)
  }

  const handleAccountSelect = (key: string | null) => {
    setSelectedAccountKey(key)
    setPage(1)
  }

  const columns: DataColumn<Transaction>[] = [
    {
      key: "date",
      header: "Date",
      render: (t) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDateTime(t.transaction_date)}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (t) => (
        <div className="max-w-xs truncate font-medium text-foreground">
          {t.description}
        </div>
      ),
    },
    {
      key: "account",
      header: "Account",
      render: (t) => (
        <span className="text-xs font-mono text-muted-foreground">
          {t.counterparty_account_id || t.account_name || "—"}
        </span>
      ),
    },
    {
      key: "bank",
      header: "Bank",
      render: (t) => (
        <span className="text-xs text-muted-foreground">
          {t.bank_name || "—"}
        </span>
      ),
    },
    {
      key: "provider",
      header: "Provider",
      render: (t) => (
        <span className="text-xs text-muted-foreground">
          {t.provider_name || "—"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (t) => (
        <span
          className={`font-semibold tabular-nums whitespace-nowrap ${
            t.type === "EXPENSE" ? "text-expense" : "text-income"
          }`}
        >
          {mask(`${t.type === "EXPENSE" ? "-" : "+"}${formatCurrency(t.amount)}`)}
        </span>
      ),
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* 1. Counterparty Header */}
      <CounterpartyOverview
      name={counterpartyName}
      accountCount={associatedAccounts.length}
      range={range}
      onRangeChange={handleRangeChange}
      periodLabel={periodLabel}
      totalPaid={totalPaid}
      totalReceived={totalReceived}
      />
      {/* 4. Counterparty Activity Dual-Axis Combo Chart */}
      <CounterpartyActivityChart
        transactions={rangedTransactions}
        range={range}
      />

      {/* 5 & 6. Associated Accounts List & Horizontal Bar Comparison */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <CounterpartyAccountList
            accounts={associatedAccounts}
            selectedAccountKey={selectedAccountKey}
            onSelectAccount={handleAccountSelect}
          />
        </div>
        <div className="lg:col-span-3">
          <CounterpartyAccountBarChart
            accounts={associatedAccounts}
            selectedAccountKey={selectedAccountKey}
            onSelectAccount={handleAccountSelect}
          />
        </div>
      </div>

      {/* 7. Counterparty Transactions with Synchronized Account Selector */}
      <CounterpartyTransactions
        counterpartyName={counterpartyName}
        associatedAccounts={associatedAccounts}
        selectedAccountKey={selectedAccountKey}
        onAccountSelect={handleAccountSelect}
        columns={columns}
        rows={paginatedRows}
        isLoading={isLoading}
        total={filteredTransactions.length}
        page={page}
        perPage={perPage}
        onPageChange={setPage}
        onRowClick={(t) => setSelectedTransaction(t)}

      />
      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}