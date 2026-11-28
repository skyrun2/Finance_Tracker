"use client"

import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { SummaryCard } from "@/components/shared/summary-card"

interface CategoryFinancialSummaryProps {
  totalIn: number
  totalOut: number
  categoryType: "INCOME" | "EXPENSE" | "OTHER"
  periodLabel: string
}

export function CategoryFinancialSummary({
  totalIn,
  totalOut,
  categoryType,
  periodLabel,
}: CategoryFinancialSummaryProps) {
  const inFirst = categoryType === "INCOME"

  const inCard = (
    <div
      key="total-in"
      className={
        categoryType === "INCOME"
          ? "rounded-xl ring-1 ring-[#059669]/35"
          : undefined
      }
    >
      <SummaryCard
        index={inFirst ? 0 : 1}
        title="Total In"
        amount={totalIn}
        subtitle={`Incoming activity · ${periodLabel}`}
        icon={ArrowDownLeft}
        tone="income"
      />
    </div>
  )

  const outCard = (
    <div
      key="total-out"
      className={
        categoryType === "EXPENSE"
          ? "rounded-xl ring-1 ring-[#EA580C]/35"
          : undefined
      }
    >
      <SummaryCard
        index={inFirst ? 1 : 0}
        title="Total Out"
        amount={totalOut}
        subtitle={`Outgoing activity · ${periodLabel}`}
        icon={ArrowUpRight}
        tone="expense"
      />
    </div>
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {inFirst ? [inCard, outCard] : [outCard, inCard]}
    </div>
  )
}