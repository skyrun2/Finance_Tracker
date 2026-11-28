"use client"

import { useMemo, useState } from "react"
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts"
import { formatCurrency, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"

export interface SubcategoryStat {
  id: string | null
  name: string
  totalIn: number
  totalOut: number
  count: number
}

interface SubcategoryDistributionChartProps {
  subcategories: SubcategoryStat[]
  categoryType: "INCOME" | "EXPENSE" | "OTHER"
  selectedSubcategoryId: string | null
  onSelectSubcategory: (id: string | null) => void
}

const SLICE_COLORS = [
  "#059669",
  "#0D9488",
  "#EA580C",
  "#2563EB",
  "#D97706",
  "#7C3AED",
  "#66756B",
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SubcatTooltip({ active, payload, visible }: any) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] px-3.5 py-2.5 shadow-md text-xs space-y-1">
      <div className="font-semibold text-[var(--text-primary)]">{item.name}</div>
      <div className="text-[var(--text-secondary)] tabular-nums">
        {visible ? formatCurrency(item.value) : `${naira} ••••`} ({item.percentage}%)
      </div>
      <div className="text-[var(--text-tertiary)] tabular-nums">
        {item.count.toLocaleString()} transaction{item.count === 1 ? "" : "s"}
      </div>
    </div>
  )
}

export function SubcategoryDistributionChart({
  subcategories,
  categoryType,
  selectedSubcategoryId,
  onSelectSubcategory,
}: SubcategoryDistributionChartProps) {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  const hasIn = subcategories.some((s) => s.totalIn > 0)
  const hasOut = subcategories.some((s) => s.totalOut > 0)
  const showDirectionToggle = categoryType === "OTHER" && hasIn && hasOut

  const [otherDirection, setOtherDirection] = useState<"OUT" | "IN">("OUT")

  const direction: "OUT" | "IN" =
    categoryType === "INCOME"
      ? "IN"
      : categoryType === "EXPENSE"
      ? "OUT"
      : showDirectionToggle
      ? otherDirection
      : hasIn && !hasOut
      ? "IN"
      : "OUT"

  const slices = useMemo(() => {
    const raw = subcategories
      .map((s) => ({
        id: s.id,
        name: s.name,
        value: direction === "IN" ? s.totalIn : s.totalOut,
        count: s.count,
      }))
      .filter((s) => s.value > 0)
      .sort((a, b) => b.value - a.value)

    const total = raw.reduce((sum, s) => sum + s.value, 0)
    return raw.map((s, index) => ({
      ...s,
      percentage: total > 0 ? Math.round((s.value / total) * 100) : 0,
      color: SLICE_COLORS[index % SLICE_COLORS.length],
    }))
  }, [subcategories, direction])

  const totalAmount = slices.reduce((sum, s) => sum + s.value, 0)

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Subcategory Distribution
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Share by monetary amount
          </p>
        </div>

        {showDirectionToggle && (
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setOtherDirection("OUT")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                direction === "OUT"
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Out
            </button>
            <button
              type="button"
              onClick={() => setOtherDirection("IN")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                direction === "IN"
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              In
            </button>
          </div>
        )}
      </div>

      {slices.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-[var(--text-tertiary)]">
          No subcategory monetary activity in this period.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={2}
                  cornerRadius={4}
                  dataKey="value"
                  onClick={(entry) => {
                    if (entry?.id) {
                      onSelectSubcategory(
                        selectedSubcategoryId === entry.id ? null : entry.id
                      )
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {slices.map((s) => (
                    <Cell
                      key={s.name}
                      fill={s.color}
                      stroke="var(--bg-card)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<SubcatTooltip visible={visible} />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-8">
              <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                {direction === "IN" ? "Total In" : "Total Out"}
              </span>
              <span className="mt-0.5 text-base font-semibold tabular-nums text-[var(--text-primary)] truncate max-w-[130px]">
                {mask(formatCurrency(totalAmount))}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            {slices.map((s) => {
              const active = s.id !== null && selectedSubcategoryId === s.id
              return (
                <button
                  key={s.name}
                  type="button"
                  onClick={() =>
                    s.id && onSelectSubcategory(active ? null : s.id)
                  }
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                    active
                      ? "bg-[var(--bg-hover)] text-[var(--text-primary)] font-medium"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]/60"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="truncate">{s.name}</span>
                  </span>
                  <span className="tabular-nums shrink-0 text-[var(--text-primary)] font-medium">
                    {mask(formatCurrency(s.value))}{" "}
                    <span className="text-[var(--text-tertiary)] font-normal">
                      ({s.percentage}%)
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}