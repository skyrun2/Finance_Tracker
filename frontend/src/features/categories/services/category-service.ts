import { api } from "@/lib/api-client"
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
  return api.get<Category[]>("/api/v1/categories")
}

export function fetchAllTimeSummary() {
  return api.get<DashboardSummary>("/api/v1/dashboard/summary?get_all=true")
}

export function fetchRangeSummary(range: DateRangeValue) {
  const queryString = applyDateRangeParams(new URLSearchParams(), range)
  return api.get<DashboardSummary>(`/api/v1/dashboard/summary?${queryString}`)
}

// Full history, used to compute accurate per-category transaction counts
export function fetchAllTransactions(): Promise<PaginatedResponse<Transaction>> {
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