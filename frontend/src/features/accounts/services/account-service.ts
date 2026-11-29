import { api } from "@/lib/api-client"
import {
  IS_DEMO_MODE,
  createDemoAccount,
  deleteAllDemoAccounts,
  deleteDemoAccount,
  getDemoAccounts,
} from "@/lib/demo-mode"
import type { Account } from "@/types"
import type { CreateAccountPayload } from "../types/account-types"

export function fetchAccounts() {
  if (IS_DEMO_MODE) return Promise.resolve(getDemoAccounts())
  return api.get<Account[]>("/api/v1/accounts")
}

export function createAccount(payload: CreateAccountPayload) {
  if (IS_DEMO_MODE) return Promise.resolve(createDemoAccount(payload))
  return api.post("/api/v1/accounts", payload)
}

export function deleteAccount(accountId: string) {
  if (IS_DEMO_MODE) {
    deleteDemoAccount(accountId)
    return Promise.resolve()
  }
  return api.delete(`/api/v1/accounts/delete/${accountId}`)
}

/** Removes the account's transactions first, then the account itself */
export async function deleteAccountWithTransactions(accountId: string) {
  if (IS_DEMO_MODE) {
    deleteDemoAccount(accountId)
    return
  }
  await api.delete(`/api/v1/transactions/by_account/${accountId}`)
  await deleteAccount(accountId)
}

export function deleteAllAccounts() {
  if (IS_DEMO_MODE) {
    deleteAllDemoAccounts()
    return Promise.resolve()
  }
  return api.delete("/api/v1/accounts/delete/all_accounts")
}

/** Removes every transaction first, then every account */
export async function deleteAllAccountsWithTransactions() {
  if (IS_DEMO_MODE) {
    deleteAllDemoAccounts()
    return
  }
  await api.delete("/api/v1/transactions/all")
  await deleteAllAccounts()
}