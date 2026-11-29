"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { DashboardSkeleton } from "@/components/shared/loading-skeletons"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import { naira } from "@/constants/app-constants"
import { useDashboard } from "@/hooks/use-dashboard"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"
import { useVisibility } from "@/hooks/use-visibility"
import type { Transaction } from "@/types"
import { DashboardCharts } from "./dashboard-charts"
import { DashboardOverview } from "./dashboard-overview"
import { LedgerOverview } from "./ledger-overview"
import { RecentTransactions } from "./recent-transactions"

export function DashboardView() {
  const { visible } = useVisibility()
  const mask = (value: string) => (visible ? value : `${naira} ••••••`)
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null)

  const {
    baseSummary,
    isLoading,
    trendData,
    categoryDonutData,
    recentTransactions,
    periodSubtitle,
  } = useDashboard()
  const { isLoading: isGuardLoading, requirement } = useOnboardingGuard()

  if (isLoading || isGuardLoading) {
    return <DashboardSkeleton />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      {requirement && (
        <SetupGatePrompt requirement={requirement} isOpen variant="banner" />
      )}

      <DashboardOverview
        baseSummary={baseSummary}
        summary={baseSummary}
        periodSubtitle={periodSubtitle}
      />

      <DashboardCharts
        trendData={trendData}
        categoryDonutData={categoryDonutData}
        periodSubtitle={periodSubtitle}
        isLoading={isLoading}
        isValuesVisible={visible}
        currencySymbol={naira}
      />

      <RecentTransactions
        transactions={recentTransactions}
        onSelect={setSelectedTransaction}
        mask={mask}
      />

      <LedgerOverview
        baseSummary={baseSummary}
        summary={baseSummary}
        mask={mask}
      />

      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}