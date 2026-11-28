// components/dashboard/recent-transactions-section.tsx
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Repeat,
} from "lucide-react";


import { isSelfTransfer } from "@/utils/transaction-utils";
import { formatDateTime,formatCurrency } from "@/utils/format-utils";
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
    <div className="rounded-xl bg-card border border-border overflow-hidden">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Recent Transactions
          </h2>
          <p className="text-xs text-muted-foreground">
            Latest activity across your accounts
          </p>
        </div>
        <Link
          href="/transactions"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View all transactions <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-border">
        {transactions.length === 0 ? (
          <div className="py-10 text-center text-sm text-tertiary-foreground">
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
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                      selfXfer
                        ? "bg-muted text-muted-foreground"
                        : isExpense
                        ? "bg-expense/10 text-expense"
                        : "bg-income/10 text-income"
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
                    <div className="font-medium text-sm text-foreground truncate">
                      {t.description}
                    </div>
                    <div className="text-xs text-tertiary-foreground mt-0.5 flex items-center gap-2">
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
                      ? "text-muted-foreground"
                      : isExpense
                      ? "text-expense"
                      : "text-income"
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