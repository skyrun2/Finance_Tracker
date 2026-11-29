"use client"

import { useQuery } from "@tanstack/react-query"
import { fetchDashboardSummary } from "@/features/dashboard/services/dashboard-service"
import { useAccounts } from "@/hooks/use-accounts"
import type { SetupRequirement } from "@/components/shared/setup-gate-prompt"

export function useOnboardingGuard() {
  const { data: accounts, isLoading: isAccountsLoading } = useAccounts()
  const { data: baseSummary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ["dashboard-base-summary"],
    queryFn: fetchDashboardSummary,
  })

  const isLoading = isAccountsLoading || isSummaryLoading
  const accountCount = accounts?.length ?? 0
  const hasAccounts = accountCount > 0

  const transactionCount = baseSummary?.total_transactions ?? 0
  const hasTransactions = transactionCount > 0

  let requirement: SetupRequirement | null = null
  if (!isLoading) {
    if (!hasAccounts) {
      requirement = "account"
    } else if (!hasTransactions) {
      requirement = "transactions"
    }
  }

  return {
    isLoading,
    hasAccounts,
    hasTransactions,
    accountCount,
    transactionCount,
    requirement,
  }
}