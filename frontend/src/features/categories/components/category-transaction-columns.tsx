import Link from "next/link"
import type { DataColumn } from "@/components/shared/data-table"
import type { Transaction } from "@/types"
import { formatCurrency, formatDateTime } from "@/utils/format-utils"

export function buildCategoryTransactionColumns(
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
      key: "counterparty",
      header: "Counterparty",
      render: (t) =>
        t.counterparty_id && t.counterparty_name ? (
          <Link
            href={`/counterparties/${t.counterparty_id}`}
            onClick={(e) => e.stopPropagation()}
            className="text-xs font-medium text-primary hover:underline capitalize"
          >
            {t.counterparty_name}
          </Link>
        ) : (
          <span className="text-xs text-muted-foreground capitalize">
            {t.counterparty_name || "—"}
          </span>
        ),
    },
    {
      key: "subcategory",
      header: "Subcategory",
      render: (t) => (
        <span className="text-xs text-muted-foreground capitalize">
          {t.subcategory_name || "—"}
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