import { api } from "@/lib/api-client"
import {
  IS_DEMO_MODE,
  getDemoDashboardSummary,
  getDemoExpenseCategoryBreakdown,
  getDemoExternalFlow,
} from "@/lib/demo-mode"
import { applyDateRangeParams } from "@/utils/date-utils"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import type {
  CategoryBreakdownItem,
  DashboardSummary,
  MonthlyHistoryPoint,
} from "@/types"

export function fetchIncomeExpensesSummary(range: DateRangeValue) {
  if (IS_DEMO_MODE) {
    return Promise.resolve(
      getDemoDashboardSummary({
        startDate: range.startDate,
        endDate: range.endDate,
      })
    )
  }
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<DashboardSummary>(
    `/api/v1/dashboard/summary${queryString ? `?${queryString}` : ""}`
  )
}

export function fetchRangeExternalFlow(range: DateRangeValue) {
  if (IS_DEMO_MODE) {
    return Promise.resolve(
      getDemoExternalFlow({
        startDate: range.startDate,
        endDate: range.endDate,
      })
    )
  }
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<MonthlyHistoryPoint[]>(
    `/api/v1/dashboard/external-flow?${queryString}`
  )
}

export function fetchExpenseCategoryBreakdown(range: DateRangeValue) {
  if (IS_DEMO_MODE) {
    return Promise.resolve(
      getDemoExpenseCategoryBreakdown({
        startDate: range.startDate,
        endDate: range.endDate,
      })
    )
  }
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<CategoryBreakdownItem[]>(
    `/api/v1/dashboard/category-breakdown?${queryString}&txn_type=EXPENSE&exclude_internal=true`
  )
}