"use client"

import { Users, ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { SummaryCard } from "@/components/shared/summary-card"
import { PageHeader } from "@/components/shared/page-header"


interface CounterPartiesOverviewProps {
  totalCounterparties: number
  totalReceived: number
  totalPaid: number
  
}

export function CounterPartiesOverview({
  totalCounterparties,
  totalReceived,
  totalPaid,
  
}: CounterPartiesOverviewProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Counterparties"
        description="Explore the people and businesses involved in your financial transactions."
      >
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          index={0}
          title="Total Counterparties"
          displayValue={totalCounterparties.toLocaleString()}
          subtitle="Unique external people & businesses"
          icon={Users}
          tone="neutral"
          maskable={false}
        />
        <SummaryCard
          index={1}
          title="Total Received"
          amount={totalReceived}
          subtitle="Combined inflows from counterparties"
          icon={ArrowDownLeft}
          tone="income"
        />
        <SummaryCard
          index={2}
          title="Total Paid"
          amount={totalPaid}
          subtitle="Combined outflows to counterparties"
          icon={ArrowUpRight}
          tone="expense"
        />
      </div>
    </div>
  )
}