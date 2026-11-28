"use client"

import { formatCurrency, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"
import type { SubcategoryStat } from "./subcategory-distribution-chart"

interface SubcategoryOverviewProps {
  subcategories: SubcategoryStat[]
  selectedSubcategoryId: string | null
  onSelectSubcategory: (id: string | null) => void
}

export function SubcategoryOverview({
  subcategories,
  selectedSubcategoryId,
  onSelectSubcategory,
}: SubcategoryOverviewProps) {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  const totalIn = subcategories.reduce((sum, s) => sum + s.totalIn, 0)
  const totalOut = subcategories.reduce((sum, s) => sum + s.totalOut, 0)
  const totalCount = subcategories.reduce((sum, s) => sum + s.count, 0)

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Subcategory Overview
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Click a subcategory to filter the transactions below
          </p>
        </div>

        {selectedSubcategoryId && (
          <button
            type="button"
            onClick={() => onSelectSubcategory(null)}
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            All Subcategories
          </button>
        )}
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-hairline)] text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="px-4 py-3 text-left font-medium">Subcategory</th>
              <th className="px-4 py-3 text-right font-medium">Total In</th>
              <th className="px-4 py-3 text-right font-medium">Total Out</th>
              <th className="px-4 py-3 text-right font-medium">Transactions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            <tr
              onClick={() => onSelectSubcategory(null)}
              className={`cursor-pointer transition-colors ${
                selectedSubcategoryId === null
                  ? "bg-[var(--bg-hover)] font-medium"
                  : "hover:bg-[var(--bg-hover)]/60"
              }`}
            >
              <td className="px-4 py-3 text-[var(--text-primary)]">
                All Subcategories
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-[#059669]">
                {mask(formatCurrency(totalIn))}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-[#EA580C]">
                {mask(formatCurrency(totalOut))}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                {totalCount.toLocaleString()}
              </td>
            </tr>

            {subcategories.map((sub) => {
              const selectable = Boolean(sub.id)
              const isSelected =
                selectable && selectedSubcategoryId === sub.id
              return (
                <tr
                  key={sub.id ?? sub.name}
                  onClick={() => {
                    if (!sub.id) return
                    onSelectSubcategory(isSelected ? null : sub.id)
                  }}
                  className={`transition-colors ${
                    selectable ? "cursor-pointer" : ""
                  } ${
                    isSelected
                      ? "bg-[var(--bg-hover)] font-medium"
                      : "hover:bg-[var(--bg-hover)]/60"
                  }`}
                >
                  <td className="px-4 py-3 text-[var(--text-primary)] capitalize">
                    {sub.name}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#059669]">
                    {mask(formatCurrency(sub.totalIn))}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#EA580C]">
                    {mask(formatCurrency(sub.totalOut))}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                    {sub.count.toLocaleString()}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}