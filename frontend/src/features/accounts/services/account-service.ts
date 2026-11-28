import { api } from "@/lib/api-client"
import type { Account } from "@/types"
import type { CreateAccountPayload } from "../types/account-types"

export function fetchAccounts() {
  return api.get<Account[]>("/api/v1/accounts")
}

export function createAccount(payload: CreateAccountPayload) {
  return api.post("/api/v1/accounts", payload)
}

export function deleteAccount(accountId: string) {
  return api.delete(`/api/v1/accounts/${accountId}`)
}