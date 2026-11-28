// components/dashboard/ledger-overview-section.tsx
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarRange,
  Database,
  Repeat,
} from "lucide-react";

import { formatCurrency,formatDate } from "@/lib/constants";



interface LedgerBaseSummary {
  total_transactions?: number;
  active_accounts_count?: number;
  earliest_date?: string | null;
  latest_date?: string | null;
  uncategorized_count?: number;
}

interface LedgerPeriodSummary {
  internal_transfers?: number;
}

interface LedgerOverviewSectionProps {
  baseSummary?: LedgerBaseSummary | null;
  summary?: LedgerPeriodSummary | null;
  /** Masks monetary values (privacy toggle) */
  mask: (value: string) => string;
}

export function LedgerOverviewSection({
  baseSummary,
  summary,
  mask,
}: LedgerOverviewSectionProps) {
  const totalTransactions = baseSummary?.total_transactions ?? 0;
  const activeAccounts = baseSummary?.active_accounts_count ?? 0;
  const uncategorizedCount = baseSummary?.uncategorized_count ?? 0;
  const hasCoverage = Boolean(
    baseSummary?.earliest_date && baseSummary?.latest_date
  );

  return (
    <section
      aria-label="Ledger Overview"
      className="rounded-xl bg-[var(--bg-elevated)]/70 border border-[var(--border-hairline)] p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Ledger Overview
        </h2>
        <span className="text-[11px] text-[var(--text-tertiary)]">
          Database record state
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Stored Transactions */}
        <div className="rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] p-3.5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Database className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>Stored Transactions</span>
          </div>
          <div className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {totalTransactions.toLocaleString()}
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            Across {activeAccounts} active account(s)
          </p>
        </div>

        {/* Statement Coverage */}
        <div className="rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] p-3.5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <CalendarRange className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
            <span>Statement Coverage</span>
          </div>
          <div className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
            {hasCoverage
              ? `${formatDate(baseSummary!.earliest_date!)} – ${formatDate(
                  baseSummary!.latest_date!
                )}`
              : "No records yet"}
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            Full imported date span
          </p>
        </div>

        {/* Self-Transfers */}
        <div className="rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] p-3.5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Repeat className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <span>Self-Transfers (30d)</span>
          </div>
          <div className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {mask(formatCurrency(summary?.internal_transfers ?? 0))}
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            Excluded from income & expenses
          </p>
        </div>

        {/* Uncategorized Items */}
        <Link
          href="/transactions?uncategorized=1"
          className="group rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] p-3.5 transition-colors hover:bg-[var(--bg-hover)] hover:border-[var(--accent-primary)]/40 block"
        >
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-2">
              <AlertCircle
                className={`h-3.5 w-3.5 ${
                  uncategorizedCount > 0
                    ? "text-[#EA580C]"
                    : "text-[var(--accent-primary)]"
                }`}
              />
              <span>Uncategorized Items</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--accent-primary)] transition-colors" />
          </div>
          <div className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {uncategorizedCount.toLocaleString()}
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--accent-primary)] font-medium">
            Review in Transactions
          </p>
        </Link>
      </div>
    </section>
  );
}