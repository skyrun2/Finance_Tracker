"use client"

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  fetchDashboardSummary,
  fetchExternalFlow,
  fetchRollingWindowTransactions,
} from "@/features/dashboard/services/dashboard-service"
import type { CategoryDonutDatum } from "@/components/shared/category-donut-chart"
import type { TrendPoint } from "@/types"
import { computeRolling30Days } from "@/utils/date-utils"
import {
  buildCategoryDonutData,
  buildTrendData,
  isVisibleInRecentActivity,
} from "@/utils/transaction-utils"

export function useDashboard() {
  // Baseline summary anchors the rolling 30-day window to the latest transaction date
  const { data: baseSummary, isLoading } = useQuery({
    queryKey: ["dashboard-base-summary"],
    queryFn: fetchDashboardSummary,
  })

  const rollingWindow = useMemo(
    () => computeRolling30Days(baseSummary?.latest_date),
    [baseSummary?.latest_date]
  )

  const { data: windowTransactionsResponse } = useQuery({
    queryKey: [
      "dashboard-30d-transactions",
      rollingWindow?.startDate,
      rollingWindow?.endDate,
    ],
    enabled: Boolean(rollingWindow?.startDate && rollingWindow?.endDate),
    queryFn: () =>
      fetchRollingWindowTransactions(
        rollingWindow!.startDate,
        rollingWindow!.endDate
      ),
  })

  const { data: externalFlow } = useQuery({
    queryKey: ["dashboard-external-flow", rollingWindow?.endDate],
    enabled: Boolean(rollingWindow),
    queryFn: () => fetchExternalFlow(rollingWindow!.endDate),
  })

  // Daily income vs expenses across the rolling window
  const trendData: TrendPoint[] = useMemo(() => {
    const transactions = windowTransactionsResponse?.data ?? []
    if (rollingWindow && transactions.length > 0) {
      return buildTrendData(transactions, rollingWindow)
    }

    return (externalFlow ?? []).map((point) => ({
      label: `${String(point.month).padStart(2, "0")}/${point.year}`,
      Income: point.income,
      Expenses: point.expense,
    }))
  }, [windowTransactionsResponse?.data, rollingWindow, externalFlow])

  // Category donut by transaction count, with per-category income and expense totals
  const categoryDonutData: CategoryDonutDatum[] = useMemo(() => {
    const transactions = windowTransactionsResponse?.data ?? []

    if (transactions.length > 0) {
      return buildCategoryDonutData(transactions)
    }

    return (baseSummary?.expenses_by_category ?? []).map((category) => ({
      name: category.name || "Uncategorized",
      count: 1,
      income: 0,
      expense: parseFloat(category.total),
    }))
  }, [windowTransactionsResponse?.data, baseSummary?.expenses_by_category])

  const recentTransactions = (baseSummary?.recent_transactions ?? [])
    .filter(isVisibleInRecentActivity)
    .slice(0, 6)

  const periodSubtitle = rollingWindow
    ? rollingWindow.label
    : "Rolling 30 days from latest transaction"

  return {
    baseSummary,
    isLoading,
    trendData,
    categoryDonutData,
    recentTransactions,
    periodSubtitle,
  }
}