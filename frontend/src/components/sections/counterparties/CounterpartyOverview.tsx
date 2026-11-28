"use client"

import {
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { SummaryCard } from "@/components/shared/summary-card"
import { DateRangePicker, type DateRangeValue } from "@/components/shared/date-range-picker"

interface CounterpartyOverviewProps {
  // Header
  name: string
  accountCount: number

  // Date range
  range: DateRangeValue
  onRangeChange: (next:DateRangeValue) => void
  periodLabel: string

  // Financial summary
  totalReceived: number
  totalPaid: number
}

export function CounterpartyOverview({
  name,
  accountCount,
  range,
  onRangeChange,
  periodLabel,
  totalReceived,
  totalPaid,
}: CounterpartyOverviewProps) {
  
  return (
    <section className="space-y-6">
      <PageHeader
        title={name}
        description="External financial activity, linked accounts, and transaction history"
        breadcrumbs={[
          { label: "Counterparties", href: "/counterparties" },
          { label: name },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            {accountCount} {accountCount === 1 ? "account" : "accounts"}
          </span>
        </div>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DateRangePicker
          value={range}
          onChange={onRangeChange}
          layoutGroupId="counterparty-overview-date-pill"
        />
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          Selected period:{" "}
          <span className="text-[var(--text-primary)]">{periodLabel}</span>
        </span>
      </div>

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
    </section>
  )
}