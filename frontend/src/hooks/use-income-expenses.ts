"use client"

import { useQuery } from "@tanstack/react-query"
import {
  fetchExpenseCategoryBreakdown,
  fetchIncomeExpensesSummary,
  fetchRangeExternalFlow,
} from "@/features/income-expenses/services/income-expenses-service"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import type { TrendPoint } from "@/types"

export function useIncomeExpenses(range: DateRangeValue) {
  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ["ie-summary", range],
    queryFn: () => fetchIncomeExpensesSummary(range),
  })

  const { data: externalFlow, isLoading: isFlowLoading } = useQuery({
    queryKey: ["ie-external-flow", range],
    queryFn: () => fetchRangeExternalFlow(range),
  })

  const { data: expenseBreakdown, isLoading: isBreakdownLoading } = useQuery({
    queryKey: ["ie-expense-cats", range],
    queryFn: () => fetchExpenseCategoryBreakdown(range),
  })

  const income = summary?.external_income ?? summary?.monthly_income ?? 0
  const expense = summary?.external_expense ?? summary?.monthly_expense ?? 0

  const chartData: TrendPoint[] = (externalFlow ?? []).map((point) => ({
    label: `${String(point.day).padStart(2, "0")}/${String(point.month).padStart(2, "0")}/${point.year}`,
    Income: point.income,
    Expenses: point.expense,
  }))

  return {
    isLoading: isSummaryLoading || isFlowLoading || isBreakdownLoading,
    income,
    expense,
    internalTransfers: summary?.internal_transfers,
    flowPoints: externalFlow ?? [],
    chartData,
    expenseBreakdown,
  }
}