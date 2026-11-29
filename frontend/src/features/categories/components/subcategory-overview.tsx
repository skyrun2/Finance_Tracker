"use client"

import { naira } from "@/constants/app-constants"; import { formatCurrency } from "@/utils/format-utils"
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
    <div className="rounded-xl bg-card border border-border overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Subcategory Overview
          </h2>
          <p className="text-xs text-muted-foreground">
            Click a subcategory to filter the transactions below
          </p>
        </div>

        {selectedSubcategoryId && (
          <button
            type="button"
            onClick={() => onSelectSubcategory(null)}
            className="text-xs font-medium text-primary hover:underline"
          >
            All Subcategories
          </button>
        )}
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-muted border-b border-border text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3 text-left font-medium">Subcategory</th>
              <th className="px-4 py-3 text-right font-medium">Total In</th>
              <th className="px-4 py-3 text-right font-medium">Total Out</th>
              <th className="px-4 py-3 text-right font-medium">Transactions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr
              onClick={() => onSelectSubcategory(null)}
              className={`cursor-pointer transition-colors ${
                selectedSubcategoryId === null
                  ? "bg-accent font-medium"
                  : "hover:bg-accent/60"
              }`}
            >
              <td className="px-4 py-3 text-foreground">
                All Subcategories
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-income">
                {mask(formatCurrency(totalIn))}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-expense">
                {mask(formatCurrency(totalOut))}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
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
                      ? "bg-accent font-medium"
                      : "hover:bg-accent/60"
                  }`}
                >
                  <td className="px-4 py-3 text-foreground capitalize">
                    {sub.name}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-income">
                    {mask(formatCurrency(sub.totalIn))}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-expense">
                    {mask(formatCurrency(sub.totalOut))}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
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