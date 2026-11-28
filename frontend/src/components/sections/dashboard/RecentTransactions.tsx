// components/dashboard/recent-transactions-section.tsx
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Repeat,
} from "lucide-react";


import { isSelfTransfer } from "@/lib/classification";
import { formatDateTime,formatCurrency } from "@/lib/constants";
import { Transaction } from "@/types";




interface RecentTransactionsSectionProps {
  transactions: Transaction[];
  onSelect: (transaction: Transaction) => void;
  /** Masks monetary values (privacy toggle) */
  mask: (value: string) => string;
}

export function RecentTransactionsSection({
  transactions,
  onSelect,
  mask,
}: RecentTransactionsSectionProps) {
  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Recent Transactions
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Latest activity across your accounts
          </p>
        </div>
        <Link
          href="/transactions"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
        >
          View all transactions <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-[var(--border-hairline)]">
        {transactions.length === 0 ? (
          <div className="py-10 text-center text-sm text-[var(--text-tertiary)]">
            No recent transactions
          </div>
        ) : (
          transactions.map((t) => {
            const selfXfer = isSelfTransfer(t);
            const isExpense = t.type === "EXPENSE";
            const sign = selfXfer ? "" : isExpense ? "-" : "+";

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelect(t)}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-hover)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                      selfXfer
                        ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                        : isExpense
                        ? "bg-[#EA580C]/10 text-[#EA580C]"
                        : "bg-[#059669]/10 text-[#059669]"
                    }`}
                  >
                    {selfXfer ? (
                      <Repeat className="h-4 w-4" />
                    ) : isExpense ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownLeft className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-[var(--text-primary)] truncate">
                      {t.description}
                    </div>
                    <div className="text-xs text-[var(--text-tertiary)] mt-0.5 flex items-center gap-2">
                      <span>
                        {selfXfer
                          ? "Self-Transfer"
                          : t.category_name || "Uncategorized"}
                      </span>
                      <span>·</span>
                      <span>{formatDateTime(t.transaction_date)}</span>
                    </div>
                  </div>
                </div>
                <div
                  className={`text-sm font-semibold tabular-nums shrink-0 ${
                    selfXfer
                      ? "text-[var(--text-secondary)]"
                      : isExpense
                      ? "text-[#EA580C]"
                      : "text-[#059669]"
                  }`}
                >
                  {mask(`${sign}${formatCurrency(t.amount)}`)}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}