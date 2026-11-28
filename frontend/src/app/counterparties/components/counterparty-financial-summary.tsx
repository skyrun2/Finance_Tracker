"use client"

import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { SummaryCard } from "@/components/shared/summary-card"

interface CounterpartyFinancialSummaryProps {
  totalReceived: number
  totalPaid: number
  periodLabel: string
}

export function CounterpartyFinancialSummary({
  totalReceived,
  totalPaid,
  periodLabel,
}: CounterpartyFinancialSummaryProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SummaryCard
        index={0}
        title="Total Received"
        amount={totalReceived}
        subtitle={`Money received · ${periodLabel}`}
        icon={ArrowDownLeft}
        tone="income"
      />
      <SummaryCard
        index={1}
        title="Total Paid"
        amount={totalPaid}
        subtitle={`Money paid · ${periodLabel}`}
        icon={ArrowUpRight}
        tone="expense"
      />
    </div>
  )
}