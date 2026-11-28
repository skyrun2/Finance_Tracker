"use client"

import { useState } from "react"
import { motion } from "motion/react"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import { naira } from "@/constants/app-constants"
import { useIncomeExpenses } from "@/hooks/use-income-expenses"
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

  const { income, expense, internalTransfers, chartData, expenseBreakdown } =
    useIncomeExpenses(range)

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
        chartData={chartData}
        expenseBreakdown={expenseBreakdown}
        isValuesVisible={visible}
        currencySymbol={naira}
        mask={mask}
      />
    </motion.div>
  )
}