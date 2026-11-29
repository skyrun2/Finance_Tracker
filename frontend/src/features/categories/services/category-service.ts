import { api } from "@/lib/api-client"
import {
  IS_DEMO_MODE,
  getDemoCategories,
  getDemoDashboardSummary,
  getDemoTransactionsPage,
} from "@/lib/demo-mode"
import { fetchAllPages } from "@/utils/fetch-all-pages"
import { applyDateRangeParams } from "@/utils/date-utils"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import type {
  Category,
  DashboardSummary,
  PaginatedResponse,
  Transaction,
} from "@/types"

export function fetchCategories() {
  if (IS_DEMO_MODE) return Promise.resolve(getDemoCategories())
  return api.get<Category[]>("/api/v1/categories")
}

export function fetchAllTimeSummary() {
  if (IS_DEMO_MODE) {
    return Promise.resolve(getDemoDashboardSummary({ getAll: true }))
  }
  return api.get<DashboardSummary>("/api/v1/dashboard/summary?get_all=true")
}

export function fetchRangeSummary(range: DateRangeValue) {
  if (IS_DEMO_MODE) {
    return Promise.resolve(
      getDemoDashboardSummary({
        startDate: range.startDate,
        endDate: range.endDate,
      })
    )
  }
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<DashboardSummary>(`/api/v1/dashboard/summary?${queryString}`)
}

// Full history, used to compute accurate per-category transaction counts
export function fetchAllTransactions(): Promise<PaginatedResponse<Transaction>> {
  if (IS_DEMO_MODE) {
    return Promise.resolve(getDemoTransactionsPage({ page: 1, perPage: 500 }))
  }
  return fetchAllPages<Transaction>((page) => {
    const params = new URLSearchParams({
      page: String(page),
      per_page: "200",
      uncategorized_only: "false",
    })
    return api.get<PaginatedResponse<Transaction>>(
      `/api/v1/transactions?${params}`
    )
  })
}

export function fetchCategoryTransactions(
  categoryId: string,
  range: DateRangeValue
): Promise<PaginatedResponse<Transaction>> {
  if (IS_DEMO_MODE) {
    return Promise.resolve(
      getDemoTransactionsPage({
        page: 1,
        perPage: 500,
        categoryId,
        startDate: range.startDate,
        endDate: range.endDate,
      })
    )
  }
  return fetchAllPages<Transaction>((page) => {
    const params = new URLSearchParams({
      page: String(page),
      category_id: categoryId,
      per_page: "200",
    })
    const queryString = applyDateRangeParams(params, range)
    return api.get<PaginatedResponse<Transaction>>(
      `/api/v1/transactions?${queryString}`
    )
  })
}