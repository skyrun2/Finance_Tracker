// components/dashboard/ledger-overview-section.tsx
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarRange,
  Database,
  Repeat,
} from "lucide-react";

import { formatCurrency,formatDate } from "@/utils/format-utils";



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
      className="rounded-xl bg-muted/70 border border-border p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Ledger Overview
        </h2>
        <span className="text-caption text-tertiary-foreground">
          Database record state
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Stored Transactions */}
        <div className="rounded-lg bg-card border border-border p-3.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Database className="h-3.5 w-3.5 text-primary" />
            <span>Stored Transactions</span>
          </div>
          <div className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">
            {totalTransactions.toLocaleString()}
          </div>
          <p className="mt-0.5 text-caption text-tertiary-foreground">
            Across {activeAccounts} active account(s)
          </p>
        </div>

        {/* Statement Coverage */}
        <div className="rounded-lg bg-card border border-border p-3.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarRange className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
            <span>Statement Coverage</span>
          </div>
          <div className="mt-1.5 text-sm font-semibold text-foreground">
            {hasCoverage
              ? `${formatDate(baseSummary!.earliest_date!)} – ${formatDate(
                  baseSummary!.latest_date!
                )}`
              : "No records yet"}
          </div>
          <p className="mt-0.5 text-caption text-tertiary-foreground">
            Full imported date span
          </p>
        </div>

        {/* Self-Transfers */}
        <div className="rounded-lg bg-card border border-border p-3.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Repeat className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Self-Transfers (30d)</span>
          </div>
          <div className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">
            {mask(formatCurrency(summary?.internal_transfers ?? 0))}
          </div>
          <p className="mt-0.5 text-caption text-tertiary-foreground">
            Excluded from income & expenses
          </p>
        </div>

        {/* Uncategorized Items */}
        <Link
          href="/transactions?uncategorized=1"
          className="group rounded-lg bg-card border border-border p-3.5 transition-colors hover:bg-accent hover:border-primary/40 block"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <AlertCircle
                className={`h-3.5 w-3.5 ${
                  uncategorizedCount > 0
                    ? "text-expense"
                    : "text-primary"
                }`}
              />
              <span>Uncategorized Items</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-tertiary-foreground group-hover:text-primary transition-colors" />
          </div>
          <div className="mt-1.5 text-lg font-semibold tabular-nums text-foreground">
            {uncategorizedCount.toLocaleString()}
          </div>
          <p className="mt-0.5 text-caption text-primary font-medium">
            Review in Transactions
          </p>
        </Link>
      </div>
    </section>
  );
}