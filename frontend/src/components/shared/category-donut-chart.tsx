"use client"

import { useState, useMemo } from "react"
import { ResponsiveContainer, PieChart, Pie, Cell, Sector } from "recharts"
import { formatCurrency, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"

export interface CategoryDonutDatum {
  name: string
  count: number
  income: number
  expense: number
  color?: string
}

interface CategoryDonutChartProps {
  data: CategoryDonutDatum[]
  totalLabel?: string
  emptyMessage?: string
  onSelectCategory?: (category: CategoryDonutDatum) => void
}

const PALETTE = [
  "#059669",
  "#0D9488",
  "#EA580C",
  "#2563EB",
  "#D97706",
  "#7C3AED",
  "#66756B",
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderActiveSlice(props: any) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
  } = props

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        cornerRadius={5}
      />
    </g>
  )
}

export function CategoryDonutChart({
  data,
  totalLabel = "Transactions",
  emptyMessage = "No category activity in this period",
  onSelectCategory,
}: CategoryDonutChartProps) {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const chartItems = useMemo(() => {
    const valid = data.filter((d) => d.count > 0)
    const total = valid.reduce((sum, d) => sum + d.count, 0)
    return valid.map((d, index) => ({
      ...d,
      color: d.color || PALETTE[index % PALETTE.length],
      percentage: total > 0 ? Math.round((d.count / total) * 100) : 0,
    }))
  }, [data])

  const totalTransactions = useMemo(
    () => chartItems.reduce((sum, item) => sum + item.count, 0),
    [chartItems]
  )

  const focusedItem =
    activeIndex !== null && chartItems[activeIndex] ? chartItems[activeIndex] : null

  if (chartItems.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-[var(--text-tertiary)]">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="relative h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
             data={chartItems}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={86}
              paddingAngle={3}
              cornerRadius={4}
              dataKey="count"
              activeShape={renderActiveSlice}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onClick={(_, index) => {
                setActiveIndex(index)
                onSelectCategory?.(chartItems[index])
              }}
              className="cursor-pointer focus:outline-none"
            >
              {chartItems.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                  stroke="var(--bg-card)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-8">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)] truncate max-w-[115px]">
            {focusedItem ? focusedItem.name : totalLabel}
          </span>
          <span className="mt-0.5 text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {focusedItem
              ? focusedItem.count.toLocaleString()
              : totalTransactions.toLocaleString()}
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">
            {focusedItem ? `${focusedItem.percentage}% share` : "total txns"}
          </span>
        </div>
      </div>

      {/* Interactive Category Detail Readout on Hover / Click */}
      <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)] px-3.5 py-2.5 min-h-[62px] flex items-center justify-between gap-3">
        {focusedItem ? (
          <>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: focusedItem.color }}
                />
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {focusedItem.name}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] tabular-nums">
                {focusedItem.count.toLocaleString()} transactions ({focusedItem.percentage}%)
              </p>
            </div>
            <div className="text-right text-xs tabular-nums shrink-0 space-y-0.5">
              <div className="text-[#059669] font-medium">
                In: {mask(formatCurrency(focusedItem.income))}
              </div>
              <div className="text-[#EA580C] font-medium">
                Out: {mask(formatCurrency(focusedItem.expense))}
              </div>
            </div>
          </>
        ) : (
          <p className="text-xs text-[var(--text-tertiary)] w-full text-center">
            Hover or click any slice to inspect transaction count, income & expenses
          </p>
        )}
      </div>

      {/* Compact Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1">
        {chartItems.map((item, index) => {
          const isSelected = activeIndex === index
          return (
            <button
              key={item.name}
              type="button"
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onClick={() => {
                setActiveIndex(index)
                onSelectCategory?.(item)
              }}
              className={`flex items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-xs transition-colors ${
                isSelected
                  ? "bg-[var(--bg-hover)] text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate font-medium">{item.name}</span>
              </span>
              <span className="tabular-nums text-[var(--text-tertiary)] shrink-0">
                {item.count} ({item.percentage}%)
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}