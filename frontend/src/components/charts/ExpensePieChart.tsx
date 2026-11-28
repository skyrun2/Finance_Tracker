"use client"

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts"
import { naira } from "@/constants/app-constants"; import { formatCurrency } from "@/utils/format-utils"

const COLORS = ["#1e293b", "#334155", "#475569", "#0f766e", "#1d4ed8", "#b45309", "#be123c", "#6d28d9", "#64748b"]

interface ExpensePieChartProps {
  data: { name: string; total: string }[]
  visible?: boolean
}

export function ExpensePieChart({ data, visible = true }: ExpensePieChartProps) {
  const chartData = data.map((d) => ({
    name: d.name || "Uncategorized",
    value: parseFloat(d.total),
  }))

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No data for this period
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
        >
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => (visible ? formatCurrency(Number(value)) : `${naira} ••••`)}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
