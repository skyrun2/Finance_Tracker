import { api } from "@/lib/api-client"
import { fetchAllPages } from "@/utils/fetch-all-pages"
import type {
  DashboardSummary,
  MonthlyHistoryPoint,
  PaginatedResponse,
  Transaction,
} from "@/types"

export function fetchDashboardSummary() {
  return api.get<DashboardSummary>("/api/v1/dashboard/summary")
}

export function fetchRollingWindowTransactions(
  startDate: string,
  endDate: string
): Promise<PaginatedResponse<Transaction>> {
  return fetchAllPages<Transaction>((page) => {
    const params = new URLSearchParams({
      page: String(page),
      per_page: "200",
      uncategorized_only: "false",
      start_date: startDate,
      end_date: endDate,
    })
    return api.get<PaginatedResponse<Transaction>>(
      `/api/v1/transactions?${params}`
    )
  })
}

export function fetchExternalFlow(endDate: string) {
  return api.get<MonthlyHistoryPoint[]>(
    `/api/v1/dashboard/external-flow?months=2&end_date=${endDate}`
  )
}