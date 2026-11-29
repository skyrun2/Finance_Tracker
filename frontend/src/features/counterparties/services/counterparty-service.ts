import { api } from "@/lib/api-client"
import {
  IS_DEMO_MODE,
  getDemoTransactionFilterOptions,
  getDemoTransactionsPage,
} from "@/lib/demo-mode"
import { fetchAllPages } from "@/utils/fetch-all-pages"
import type {
  PaginatedResponse,
  Transaction,
  TransactionFilterOptions,
} from "@/types"

export function fetchTransactionFilterOptions() {
  if (IS_DEMO_MODE) return Promise.resolve(getDemoTransactionFilterOptions())
  return api.get<TransactionFilterOptions>(
    "/api/v1/transactions/filters/options"
  )
}

// Full history, used to compute received, taken and account identifiers per counterparty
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

export function fetchCounterpartyHistory(
  counterpartyId: string
): Promise<PaginatedResponse<Transaction>> {
  if (IS_DEMO_MODE) {
    return Promise.resolve(
      getDemoTransactionsPage({ page: 1, perPage: 500, counterpartyId })
    )
  }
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