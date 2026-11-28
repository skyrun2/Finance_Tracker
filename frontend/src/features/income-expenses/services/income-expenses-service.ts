import { api } from "@/lib/api-client"
import { applyDateRangeParams } from "@/utils/date-utils"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import type {
  CategoryBreakdownItem,
  DashboardSummary,
  MonthlyHistoryPoint,
} from "@/types"

export function fetchIncomeExpensesSummary(range: DateRangeValue) {
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<DashboardSummary>(
    `/api/v1/dashboard/summary${queryString ? `?${queryString}` : ""}`
  )
}

export function fetchRangeExternalFlow(range: DateRangeValue) {
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<MonthlyHistoryPoint[]>(
    `/api/v1/dashboard/external-flow?${queryString}`
  )
}

export function fetchExpenseCategoryBreakdown(range: DateRangeValue) {
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<CategoryBreakdownItem[]>(
    `/api/v1/dashboard/category-breakdown?${queryString}&txn_type=EXPENSE&exclude_internal=true`
  )
}