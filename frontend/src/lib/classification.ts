import type { Transaction } from "@/types"

export function isSameAccountSweep(t: Transaction): boolean {
  return (
    t.type === "SAVINGS" ||
    (t.is_internal && !t.counterparty_account_id && t.type !== "TRANSFER")
  )
}

export function isSelfTransfer(t: Transaction): boolean {
  return t.type === "TRANSFER" || (t.is_internal && !isSameAccountSweep(t))
}

export function isExternalIncome(t: Transaction): boolean {
  return t.type === "INCOME" && !t.is_internal
}

export function isExternalExpense(t: Transaction): boolean {
  return t.type === "EXPENSE" && !t.is_internal
}

export function isVisibleInRecentActivity(t: Transaction): boolean {
  return !isSameAccountSweep(t)
}