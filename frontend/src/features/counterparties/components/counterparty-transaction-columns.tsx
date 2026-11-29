import type { DataColumn } from "@/components/shared/data-table"
import type { Transaction } from "@/types"
import { formatCurrency, formatDateTime } from "@/utils/format-utils"

export function buildCounterpartyTransactionColumns(
  mask: (value: string) => string
): DataColumn<Transaction>[] {
  return [
    {
      key: "date",
      header: "Date",
      render: (t) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDateTime(t.transaction_date)}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (t) => (
        <div className="max-w-xs truncate font-medium text-foreground">
          {t.description}
        </div>
      ),
    },
    {
      key: "account",
      header: "Account",
      render: (t) => (
        <span className="text-xs font-mono text-muted-foreground">
          {t.counterparty_account_id || t.account_name || "—"}
        </span>
      ),
    },
    {
      key: "bank",
      header: "Bank",
      render: (t) => (
        <span className="text-xs text-muted-foreground">
          {t.bank_name || "—"}
        </span>
      ),
    },
    {
      key: "provider",
      header: "Provider",
      render: (t) => (
        <span className="text-xs text-muted-foreground">
          {t.provider_name || "—"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (t) => (
        <span
          className={`font-semibold tabular-nums whitespace-nowrap ${
            t.type === "EXPENSE" ? "text-expense" : "text-income"
          }`}
        >
          {mask(`${t.type === "EXPENSE" ? "-" : "+"}${formatCurrency(t.amount)}`)}
        </span>
      ),
    },
  ]
}