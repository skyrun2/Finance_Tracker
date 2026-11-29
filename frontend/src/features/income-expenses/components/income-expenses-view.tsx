"use client"

import { useState } from "react"
import { motion } from "motion/react"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import { AnalyticsPageSkeleton } from "@/components/shared/loading-skeletons"
import { PageHeader } from "@/components/shared/page-header"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { naira } from "@/constants/app-constants"
import { useIncomeExpenses } from "@/hooks/use-income-expenses"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"
import { useVisibility } from "@/hooks/use-visibility"
import { IncomeExpensesCharts } from "./income-expenses-charts"
import { IncomeExpensesOverview } from "./income-expenses-overview"

export function IncomeExpensesView() {
  const { visible } = useVisibility()
  const mask = (value: string) => (visible ? value : `${naira} ••••••`)
  const [range, setRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  })

  const {
    isLoading,
    income,
    expense,
    internalTransfers,
    flowPoints,
    expenseBreakdown,
  } = useIncomeExpenses(range)
  const { isLoading: isGuardLoading, requirement } = useOnboardingGuard()

  if (isLoading || isGuardLoading) {
    return <AnalyticsPageSkeleton />
  }

  if (requirement) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Income & Expenses"
          description="External cash inflows, outflows, and net savings velocity"
        />
        <SetupGatePrompt requirement={requirement} isOpen variant="page" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      <IncomeExpensesOverview
        range={range}
        onRangeChange={setRange}
        income={income}
        expense={expense}
        internalTransfers={internalTransfers}
      />

      <IncomeExpensesCharts
        key={`${range.preset}-${range.startDate}-${range.endDate}`}
        flowPoints={flowPoints}
        expenseBreakdown={expenseBreakdown}
        isValuesVisible={visible}
        currencySymbol={naira}
        mask={mask}
      />
    </motion.div>
  )
}