"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export interface DataColumn<T> {
  key: string
  header: string
  align?: "left" | "right"
  className?: string
  render: (row: T) => React.ReactNode
}

interface DataTableProps<T> {
  columns: DataColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  isLoading?: boolean
  emptyMessage?: string
  onRowClick?: (row: T) => void
  page?: number
  perPage?: number
  total?: number
  onPageChange?: (page: number) => void
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading = false,
  emptyMessage = "No records found",
  onRowClick,
  page = 1,
  perPage = 50,
  total,
  onPageChange,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] py-12 text-center text-sm text-[var(--text-secondary)]">
        {emptyMessage}
      </div>
    )
  }

  const totalPages = total ? Math.max(1, Math.ceil(total / perPage)) : 1

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)]">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-hairline)] text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "px-4 py-3 font-medium",
                    col.align === "right" ? "text-right" : "text-left",
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "transition-colors",
                  onRowClick && "cursor-pointer hover:bg-[var(--bg-hover)]"
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-3",
                      col.align === "right" ? "text-right" : "text-left",
                      col.className
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {onPageChange && total !== undefined && (
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span className="tabular-nums">
            Page {page} of {totalPages} ({total.toLocaleString()} records)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}