import { api } from "@/lib/api-client"
import { fetchAllPages } from "@/utils/fetch-all-pages"
import type {
  PaginatedResponse,
  Transaction,
  TransactionFilterOptions,
} from "@/types"

export function fetchTransactionFilterOptions() {
  return api.get<TransactionFilterOptions>(
    "/api/v1/transactions/filters/options"
  )
}

// Full history, used to compute received, taken and account identifiers per counterparty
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

export function fetchCounterpartyHistory(
  counterpartyId: string
): Promise<PaginatedResponse<Transaction>> {
  return fetchAllPages<Transaction>((page) => {
    const params = new URLSearchParams({
      counterparty_id: encodeURIComponent(counterpartyId),
      page: String(page),
      per_page: "200",
    })
    return api.get<PaginatedResponse<Transaction>>(
      `/api/v1/transactions?${params}`
    )
  })
}