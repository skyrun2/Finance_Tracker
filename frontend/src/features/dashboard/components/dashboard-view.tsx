"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import { naira } from "@/constants/app-constants"
import { useDashboard } from "@/hooks/use-dashboard"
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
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