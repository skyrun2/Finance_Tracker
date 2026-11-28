"use client"

import Link from "next/link"
import { ChevronLeft, ChevronRight, AlertCircle } from "lucide-react"
import type { Transaction } from "@/types"
import { formatCurrency, formatDate, naira } from "@/lib/constants"
import { isSelfTransfer } from "@/lib/classification"
import { useVisibility } from "@/hooks/use-visibility"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"

interface TransactionsListProps {
  rows: Transaction[]
  isLoading: boolean
  isError: boolean
  page: number
  perPage: number
  total: number
  searchQuery: string
  onClearSearch: () => void
  onPageChange: (nextPage: number) => void
  onSelectTransaction: (transaction: Transaction) => void
}

function formatTimeOnly(dateStr: string): string {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

const LINK_CLASS =
  "text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-xs transition-colors"

export function TransactionsList({
  rows,
  isLoading,
  isError,
  page,
  perPage,
  total,
  searchQuery,
  onClearSearch,
  onPageChange,
  onSelectTransaction,
}: TransactionsListProps) {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const startItem = total === 0 ? 0 : (page - 1) * perPage + 1
  const endItem = Math.min(page * perPage, total)

  if (isLoading) {
    return (
      <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden">
        <div className="divide-y divide-[var(--border-hairline)]">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="px-4 py-3.5 flex items-center gap-4">
              <Skeleton className="h-4 w-24 shrink-0" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-28 hidden md:block" />
              <Skeleton className="h-4 w-24 hidden lg:block" />
              <Skeleton className="h-4 w-24 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] py-12 px-4 flex flex-col items-center justify-center text-center gap-2">
        <AlertCircle className="h-6 w-6 text-[#EA580C]" />
        <p className="text-sm font-medium text-[var(--text-primary)]">
          Unable to load transactions
        </p>
        <p className="text-xs text-[var(--text-secondary)]">
          Please check your connection and try again.
        </p>
      </div>
    )
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] py-10 px-4">
        <EmptyState message="No transactions found." />
        {searchQuery.trim() && (
          <div className="mt-1 text-center">
            <button
              type="button"
              onClick={onClearSearch}
              className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
            >
              Clear search or try another term
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden">
      {/* Desktop & Tablet Table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-hairline)] text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="px-4 py-3 text-left font-medium w-32">Date</th>
              <th className="px-4 py-3 text-left font-medium min-w-[220px]">
                Description
              </th>
              <th className="px-4 py-3 text-left font-medium">Counterparty</th>
              <th className="px-4 py-3 text-left font-medium">Category</th>
              <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">
                Bank
              </th>
              <th className="px-4 py-3 text-left font-medium hidden xl:table-cell">
                Provider
              </th>
              <th className="px-4 py-3 text-right font-medium w-36">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {rows.map((t) => {
              const selfXfer = isSelfTransfer(t)
              const timeText = formatTimeOnly(t.transaction_date)
              const amountColor = selfXfer
                ? "text-[var(--text-secondary)]"
                : t.type === "EXPENSE"
                ? "text-[#EA580C]"
                : "text-[#059669]"
              const signPrefix =
                t.type === "EXPENSE" ? "-" : selfXfer ? "" : "+"

              return (
                <tr
                  key={t.id}
                  onClick={() => onSelectTransaction(t)}
                  className="cursor-pointer transition-colors hover:bg-[var(--bg-hover)]/70"
                >
                  {/* Date */}
                  <td className="px-4 py-3 align-top whitespace-nowrap">
                    <div className="text-xs font-medium text-[var(--text-primary)]">
                      {formatDate(t.transaction_date)}
                    </div>
                    {timeText && (
                      <div className="text-[11px] text-[var(--text-tertiary)] tabular-nums">
                        {timeText}
                      </div>
                    )}
                  </td>

                  {/* Description */}
                  <td className="px-4 py-3 align-top max-w-xs lg:max-w-md">
                    <div
                      className="font-medium text-[var(--text-primary)] truncate"
                      title={t.description}
                    >
                      {t.description}
                    </div>
                    {t.account_name && (
                      <div className="text-[11px] text-[var(--text-tertiary)] truncate">
                        {t.account_name}
                      </div>
                    )}
                  </td>

                  {/* Counterparty */}
                  <td className="px-4 py-3 align-top text-xs">
                    {t.counterparty_name ? (
                      <Link
                        href={`/counterparties/${encodeURIComponent(
                          t.counterparty_id || t.counterparty_name
                        )}`}
                        onClick={(e) => e.stopPropagation()}
                        className={`${LINK_CLASS} font-medium capitalize`}
                      >
                        {t.counterparty_name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-tertiary)]">—</span>
                    )}
                  </td>

                  {/* Category & Subcategory */}
                  <td className="px-4 py-3 align-top text-xs">
                    {selfXfer ? (
                      <span className="text-[var(--text-secondary)]">
                        Self-Transfer
                      </span>
                    ) : t.category_id && t.category_name ? (
                      <div className="space-y-0.5">
                        <div>
                          <Link
                            href={`/categories/${t.category_id}`}
                            onClick={(e) => e.stopPropagation()}
                            className={`${LINK_CLASS} font-medium`}
                          >
                            {t.category_name}
                          </Link>
                        </div>
                        {t.subcategory_name && (
                          <div>
                            <Link
                              href={`/categories/${t.category_id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:underline underline-offset-2 capitalize"
                            >
                              {t.subcategory_name}
                            </Link>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-[var(--text-tertiary)]">
                        {t.category_name || "Uncategorized"}
                      </span>
                    )}
                  </td>

                  {/* Bank */}
                  <td className="px-4 py-3 align-top text-xs hidden lg:table-cell">
                    {t.bank_name ? (
                      <Link
                        href={`/banks/${encodeURIComponent(
                          t.bank_id || t.bank_name
                        )}`}
                        onClick={(e) => e.stopPropagation()}
                        className={`${LINK_CLASS} uppercase`}
                      >
                        {t.bank_name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-tertiary)]">—</span>
                    )}
                  </td>

                  {/* Provider */}
                  <td className="px-4 py-3 align-top text-xs hidden xl:table-cell">
                    {t.provider_name ? (
                      <Link
                        href={`/providers/${encodeURIComponent(
                          t.provider_id || t.provider_name
                        )}`}
                        onClick={(e) => e.stopPropagation()}
                        className={`${LINK_CLASS} uppercase`}
                      >
                        {t.provider_name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-tertiary)]">—</span>
                    )}
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                    <span className={`font-semibold tabular-nums ${amountColor}`}>
                      {mask(`${signPrefix}${formatCurrency(t.amount)}`)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Compact Transaction List */}
      <div className="sm:hidden divide-y divide-[var(--border-hairline)]">
        {rows.map((t) => {
          const selfXfer = isSelfTransfer(t)
          const amountColor = selfXfer
            ? "text-[var(--text-secondary)]"
            : t.type === "EXPENSE"
            ? "text-[#EA580C]"
            : "text-[#059669]"
          const signPrefix = t.type === "EXPENSE" ? "-" : selfXfer ? "" : "+"

          return (
            <div
              key={t.id}
              onClick={() => onSelectTransaction(t)}
              className="px-4 py-3.5 space-y-1.5 cursor-pointer active:bg-[var(--bg-hover)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="font-medium text-sm text-[var(--text-primary)] line-clamp-1">
                  {t.description}
                </div>
                <span
                  className={`text-sm font-semibold tabular-nums shrink-0 ${amountColor}`}
                >
                  {mask(`${signPrefix}${formatCurrency(t.amount)}`)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span>{formatDate(t.transaction_date)}</span>
                <div className="flex items-center gap-2 truncate">
                  {t.counterparty_name && (
                    <Link
                      href={`/counterparties/${encodeURIComponent(
                        t.counterparty_id || t.counterparty_name
                      )}`}
                      onClick={(e) => e.stopPropagation()}
                      className={`${LINK_CLASS} capitalize truncate`}
                    >
                      {t.counterparty_name}
                    </Link>
                  )}
                  {t.category_id && t.category_name && (
                    <Link
                      href={`/categories/${t.category_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[var(--text-tertiary)] hover:text-[var(--accent-primary)] hover:underline"
                    >
                      · {t.category_name}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination Footer */}
      <div className="px-4 py-3 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]/40 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
        <span className="tabular-nums">
          Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of{" "}
          {total.toLocaleString()} transaction{total === 1 ? "" : "s"}
        </span>

        <div className="flex items-center gap-2">
          <span className="tabular-nums text-[var(--text-tertiary)]">
            Page {page.toLocaleString()} of {totalPages.toLocaleString()}
          </span>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1.5 font-medium text-[var(--text-primary)] disabled:opacity-40 hover:bg-[var(--bg-hover)] transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1.5 font-medium text-[var(--text-primary)] disabled:opacity-40 hover:bg-[var(--bg-hover)] transition-colors"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}