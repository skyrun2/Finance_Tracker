"use client"

import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api-client"
import type { DashboardSummary, MonthlyHistoryPoint, CategoryBreakdownItem, TrendPoint } from "@/types"
import { naira } from "@/constants/app-constants"
import {  type DateRangeValue } from "@/components/shared/date-range-picker"
import { useVisibility } from "@/hooks/use-visibility"
import { IncomeExpensesOverview } from "@/components/sections/inc-exp/IncExpOverview"
import { IncExpCharts } from "@/components/sections/inc-exp/IncExpCharts"
import { applyDateRangeParams, getDateDifference, getDateTimeRange } from "@/utils/date-utils"



export default function IncomeExpensesPage() {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)
  const [range, setRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  })

  const { data: summary } = useQuery<DashboardSummary>({
    queryKey: ["ie-summary", range],
    queryFn: () => {
      const params = new URLSearchParams()
      const qs = applyDateRangeParams(params,range)  
      return api.get(`/api/v1/dashboard/summary${qs ? `?${qs}` : ""}`)
    },
  })

  const { data: externalFlow } = useQuery<MonthlyHistoryPoint[]>({
    queryKey: ["ie-external-flow",range],
    queryFn: () => {
      
      const params = new URLSearchParams()

      const qs = applyDateRangeParams(params,range)
      // console.log({url:`/api/v1/dashboard/external-flow?${qs}`});
      
      return api.get(`/api/v1/dashboard/external-flow?${qs}`)

    },

  })
 
  

  const { data: expenseBreakdown } = useQuery<CategoryBreakdownItem[]>({
    queryKey: ["ie-expense-cats", range],
    queryFn: () =>{
      const params = new URLSearchParams
      const qs = applyDateRangeParams(params,range)
      const transactionType = "EXPENSE"
      return api.get(
        `/api/v1/dashboard/category-breakdown?${qs}&txn_type=${transactionType}&exclude_internal=true`
      )

    },
  })

  const income = summary?.external_income ?? summary?.monthly_income ?? 0
  const expense = summary?.external_expense ?? summary?.monthly_expense ?? 0
  

  const chartData : TrendPoint[]= (externalFlow ?? []).map((pt) => ({
    label: `${String(pt.day).padStart(2, "0")}/${String(pt.month).padStart(2, "0")}/${pt.year}`,
    Income: pt.income,
    Expenses: pt.expense,
  }))
  useEffect(()=>{
    console.log(range);
    
  },[range])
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
        internalTransfers={summary?.internal_transfers}
      />


      <IncExpCharts
        chartData={chartData}
        expenseBreakdown={expenseBreakdown}
        visible={visible}
        mask={mask}
        naira={naira}
      />
    </motion.div>
  )
}