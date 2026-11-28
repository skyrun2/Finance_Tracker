"use client"

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LabelList,
} from "recharts"

export interface CategoryDistributionItem {
  id: string
  name: string
  count: number
  type: "INCOME" | "EXPENSE" | "OTHER"
  color: string
}

interface CategoryDistributionChartProps {
  items: CategoryDistributionItem[]
  onSelectCategory?: (id: string) => void
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function DistributionTooltip({ active, payload }: any) {
  if (!active || !payload || payload.length === 0) return null
  const item: CategoryDistributionItem = payload[0].payload
  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] px-3.5 py-2.5 shadow-md text-xs space-y-1">
      <div className="font-semibold text-[var(--text-primary)]">{item.name}</div>
      <div className="text-[var(--text-secondary)] tabular-nums">
        {item.count.toLocaleString()} transaction{item.count === 1 ? "" : "s"}
      </div>
    </div>
  )
}

export function CategoryDistributionChart({
  items,
  onSelectCategory,
}: CategoryDistributionChartProps) {
  const sorted = [...items]
    .filter((i) => i.count > 0)
    .sort((a, b) => b.count - a.count)

  const chartHeight = Math.max(240, sorted.length * 42)

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Category Distribution
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Transaction count per category across available history
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-sm text-[var(--text-tertiary)]">
          No categorized transaction history available yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={sorted}
            layout="vertical"
            margin={{ top: 4, right: 48, left: 8, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
              stroke="var(--border-hairline)"
            />
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              tick={{ fontSize: 12, fill: "var(--text-primary)" }}
            />
            <Tooltip
              content={<DistributionTooltip />}
              cursor={{ fill: "var(--bg-hover)" }}
            />
            <Bar
              dataKey="count"
              radius={[0, 6, 6, 0]}
              barSize={22}
              onClick={(data) => {
                if (data?.id) onSelectCategory?.(data.id)
              }}
              className="cursor-pointer"
            >
              {sorted.map((entry) => (
                <Cell key={entry.id} fill={entry.color} />
              ))}
              <LabelList
                dataKey="count"
                position="right"
                formatter={(v: unknown) => Number(v ?? 0).toLocaleString()}
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  fill: "var(--text-secondary)",
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}