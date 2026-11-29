import { api } from "@/lib/api-client"
import { IS_DEMO_MODE, getDemoTransactionsPage } from "@/lib/demo-mode"
import type { PaginatedResponse, Transaction } from "@/types"

interface FetchTransactionsPageParams {
  page: number
  perPage: number
  startDate: string
  endDate: string
}

export function fetchTransactionsPage({
  page,
  perPage,
  startDate,
  endDate,
}: FetchTransactionsPageParams) {
  if (IS_DEMO_MODE) {
    return Promise.resolve(
      getDemoTransactionsPage({ page, perPage, startDate, endDate })
    )
  }
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })
  if (startDate) params.set("start_date", startDate)
  if (endDate) params.set("end_date", endDate)
  return api.get<PaginatedResponse<Transaction>>(
    `/api/v1/transactions?${params.toString()}`
  )
}

interface FetchTransactionSearchPoolParams {
  startDate: string
  endDate: string
}

// Largest single page, searched client-side across all text fields
export function fetchTransactionSearchPool({
  startDate,
  endDate,
}: FetchTransactionSearchPoolParams) {
  return fetchTransactionsPage({ page: 1, perPage: 200, startDate, endDate })
}