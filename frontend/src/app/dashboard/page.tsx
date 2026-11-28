"use client"


import { useEffect, useMemo, useState } from "react"
import { motion } from "motion/react"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api-client"
import type {
  DashboardSummary,
  MonthlyHistoryPoint,
  Transaction,
  PaginatedResponse,
  TrendPoint,
} from "@/types"
import { naira } from "@/constants/app-constants"
import { isSelfTransfer, isVisibleInRecentActivity } from "@/utils/transaction-utils"
import {
  type CategoryDonutDatum,
} from "@/components/shared/category-donut-chart"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import { useVisibility } from "@/hooks/use-visibility"
import { DashboardOverviewSection } from "@/components/sections/dashboard/DashboardOverview"
import { DashboardChartsSection } from "@/components/sections/dashboard/DashboardCharts"
import { RecentTransactionsSection } from "@/components/sections/dashboard/RecentTransactions"
import { LedgerOverviewSection } from "@/components/sections/dashboard/LedgerOverview"
import { buildCategoryDonutData, buildTrendData } from "@/utils/transaction-utils"; import { computeRolling30Days } from "@/utils/date-utils"
import { fetchAllPages } from "@/utils/fetch-all-pages"


export default function DashboardPage() {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)

  // Step 1: Fetch baseline summary to anchor the rolling 30-day window from the latest transaction date
  const { data: baseSummary, isLoading } = useQuery<DashboardSummary>({
    queryKey: ["dashboard-base-summary"],
    queryFn: () => api.get("/api/v1/dashboard/summary"),
  })

  const rollingWindow = useMemo(
    () => computeRolling30Days(baseSummary?.latest_date),
    [baseSummary?.latest_date]
  )
  
  // Fetch transactions within the 30-day rolling window to aggregate daily cashflow & per-category txn count + income/expense
  // console.log("rollingWindow:", rollingWindow);
  


  const { data: windowTransactionsResponse, status, fetchStatus } = useQuery<PaginatedResponse<Transaction>>({
    queryKey: [
      "dashboard-30d-transactions",
      rollingWindow?.startDate,
      rollingWindow?.endDate,
    ],
    enabled: Boolean(rollingWindow?.startDate && rollingWindow?.endDate),
    queryFn: () =>
    fetchAllPages<Transaction>((page) => {
      const params = new URLSearchParams({
        page: String(page),
        per_page: "200",
        uncategorized_only: "false",
        start_date: rollingWindow!.startDate,
        end_date: rollingWindow!.endDate,
      });
      return api.get(`/api/v1/transactions?${params}`);
    }),
  });

  useEffect(()=>{
    console.log({windowTxnsRes: windowTransactionsResponse,status,fetchStatus,rollingWindow});
    
  },[windowTransactionsResponse])
  

  const { data: externalFlow } = useQuery<MonthlyHistoryPoint[]>({
    queryKey: ["dashboard-external-flow", rollingWindow?.endDate],
    enabled: Boolean(rollingWindow),
    queryFn: () =>
      api.get(
        `/api/v1/dashboard/external-flow?months=2&end_date=${rollingWindow!.endDate}`
      ),
  })

  const summary = baseSummary 

  // Aggregate daily income vs expenses across the 30-day rolling window
  const trendData : TrendPoint[] = useMemo(() => {
    const transactions = windowTransactionsResponse?.data ?? []
    // if (rollingWindow && txns.length > 0) {
     if (rollingWindow && transactions.length > 0) {
      return buildTrendData(transactions, rollingWindow);
    }

    return (externalFlow ?? []).map((pt) => ({
      label: `${String(pt.month).padStart(2, "0")}/${pt.year}`,
      Income: pt.income,
      Expenses: pt.expense,
    }))
  }, [windowTransactionsResponse?.data, rollingWindow, externalFlow])

  // Aggregate category doughnut data by transaction count, including per-category income & expense totals
  const categoryDonutData: CategoryDonutDatum[] = useMemo(() => {
    const transactions = windowTransactionsResponse?.data ?? []
    // console.log({wi});
    
    if (transactions.length > 0) {
      return buildCategoryDonutData(transactions);
    }

    return (summary?.expenses_by_category ?? []).map((c) => ({
      name: c.name || "Uncategorized",
      count: 1,
      income: 0,
      expense: parseFloat(c.total),
    }))
  }, [windowTransactionsResponse?.data, summary?.expenses_by_category])

  const recentTransactions = (baseSummary?.recent_transactions ?? [])
    .filter(isVisibleInRecentActivity)
    .slice(0, 6)

  const periodSubtitle = rollingWindow
    ? rollingWindow.label
    : "Rolling 30 days from latest transaction"
    
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      
      <DashboardOverviewSection
        baseSummary={baseSummary}
        summary={summary}
        periodSubtitle={periodSubtitle}
      />

      <DashboardChartsSection
        trendData={trendData}
        categoryDonutData={categoryDonutData}
        periodSubtitle={periodSubtitle}
        isLoading={isLoading}
        visible={visible}
        naira={naira}
      />

      {/* 5. Recent Transactions (5–7 items) */}
      <RecentTransactionsSection
        transactions={recentTransactions}
        onSelect={setSelectedTransaction}
        mask={mask}
      />
      {/* 6. Ledger Overview — Compact, Subdued Bordered Container at Bottom */}
      <LedgerOverviewSection
        baseSummary={baseSummary}
        summary={summary}
        mask={mask}
      />

      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}