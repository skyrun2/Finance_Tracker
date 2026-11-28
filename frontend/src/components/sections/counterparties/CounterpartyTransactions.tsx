"use client"

import { CounterpartyAccountStat } from "@/app/counterparties/components/counterparty-account-list"
import { DataColumn, DataTable,  } from "@/components/shared/data-table"
import  { type Transaction } from "@/types"


interface CounterpartyTransactionsProps {
  counterpartyName: string

  // Account filter
  associatedAccounts: CounterpartyAccountStat[]
  selectedAccountKey: string | null
  onAccountSelect: (key: string | null) => void

  // Table
  columns: DataColumn<Transaction>[]
  rows: Transaction[]
  isLoading: boolean
  page: number
  perPage: number
  total: number
  onPageChange: (page: number) => void
  onRowClick: (transaction: Transaction) => void
}

export function CounterpartyTransactions({
  counterpartyName,
  associatedAccounts,
  selectedAccountKey,
  onAccountSelect,
  columns,
  rows,
  isLoading,
  page,
  perPage,
  total,
  onPageChange,
  onRowClick,
}: CounterpartyTransactionsProps) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Transactions
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Inspect individual transactions with {counterpartyName}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="cp-account-filter"
            className="text-xs font-medium text-[var(--text-secondary)]"
          >
            Account:
          </label>
          <select
            id="cp-account-filter"
            value={selectedAccountKey ?? ""}
            onChange={(e) => onAccountSelect(e.target.value || null)}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="">All Accounts</option>
            {associatedAccounts.map((acc) => (
              <option key={acc.key} value={acc.key}>
                {acc.label} ({acc.identifier})
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(t) => t.id}
        isLoading={isLoading}
        emptyMessage="No transactions match the selected period and account."
        page={page}
        perPage={perPage}
        total={total}
        onPageChange={onPageChange}
        onRowClick={onRowClick}
      />
    </section>
  )
}