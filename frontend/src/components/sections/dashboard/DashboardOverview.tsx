// components/dashboard/dashboard-overview-section.tsx
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Landmark, Wallet } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SummaryCard } from "@/components/shared/summary-card";


interface BaseSummary {
  total_balance?: number;
  active_accounts_count?: number;
}

interface PeriodSummary {
  external_income?: number;
  monthly_income?: number;
  external_expense?: number;
  monthly_expense?: number;
}

interface DashboardOverviewSectionProps {
  baseSummary?: BaseSummary | null;
  summary?: PeriodSummary | null;
  periodSubtitle: string;
}

export function DashboardOverviewSection({
  baseSummary,
  summary,
  periodSubtitle,
}: DashboardOverviewSectionProps) {
  const income = summary?.external_income ?? summary?.monthly_income ?? 0;
  const expense = summary?.external_expense ?? summary?.monthly_expense ?? 0;
  
  
  return (
    <>
      {/* 1. Dashboard Header: Accounts link at top right, zero filters */}
      <PageHeader
        title="Dashboard"
        description="Here's an overview of your finances for the past 30 days."
      >
        <Link
          href="/accounts"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] shadow-2xs transition-colors hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)]/40"
        >
          <Landmark className="h-4 w-4 text-[var(--accent-primary)]" />
          Accounts
        </Link>
      </PageHeader>

      {/* 2. Financial Summary: strictly 3 metrics (Total Balance, 30d Income, 30d Expenses) */}
      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          index={0}
          title="Total Balance"
          amount={baseSummary?.total_balance ?? 0}
          subtitle={`Across ${baseSummary?.active_accounts_count ?? 0} active account(s)`}
          icon={Wallet}
          tone="neutral"
        />
        <SummaryCard
          index={1}
          title="Income"
          amount={income}
          subtitle={periodSubtitle}
          icon={ArrowDownLeft}
          tone="income"
        />
        <SummaryCard
          index={2}
          title="Expenses"
          amount={expense}
          subtitle={periodSubtitle}
          icon={ArrowUpRight}
          tone="expense"
        />
      </div>
    </>
  );
}