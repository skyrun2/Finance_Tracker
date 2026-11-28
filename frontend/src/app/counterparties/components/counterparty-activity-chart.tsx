"use client"

import { useMemo, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts"
import type { Transaction } from "@/types"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import { formatCurrency, formatDate, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"
import { cn } from "@/lib/utils"

interface CounterpartyActivityChartProps {
  transactions: Transaction[]
  range: DateRangeValue
}

interface ActivityBucket {
  key: string
  label: string
  count: number
  amount: number
}

type Direction = "RECEIVED" | "PAID"
type Granularity = "DAY" | "WEEK" | "MONTH" | "YEAR"

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`
}

function startOfWeekIso(d: Date): string {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = copy.getDay()
  const diff = day === 0 ? -6 : 1 - day
  copy.setDate(copy.getDate() + diff)
  return toIsoDate(copy)
}

function chooseGranularity(range: DateRangeValue, minDate: Date, maxDate: Date): Granularity {
  if (range.preset === "7D" || range.preset === "30D") return "DAY"
  if (range.preset === "3M" || range.preset === "6M") return "WEEK"
  if (range.preset === "1Y") return "MONTH"

  const spanDays = Math.max(
    1,
    Math.round((maxDate.getTime() - minDate.getTime()) / 86400000) + 1
  )
  if (spanDays <= 45) return "DAY"
  if (spanDays <= 210) return "WEEK"
  if (spanDays <= 900) return "MONTH"
  return "YEAR"
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ActivityTooltip({ active, payload, visible }: any) {
  if (!active || !payload || payload.length === 0) return null
  const pt: ActivityBucket = payload[0].payload
  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] px-3.5 py-2.5 shadow-md text-xs space-y-1.5">
      <div className="font-semibold text-[var(--text-primary)] border-b border-[var(--border-hairline)] pb-1">
        {pt.label}
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[var(--text-secondary)]">Transactions</span>
        <span className="font-semibold tabular-nums text-[var(--text-primary)]">
          {pt.count.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[var(--text-secondary)]">Total Amount</span>
        <span className="font-semibold tabular-nums text-[var(--text-primary)]">
          {visible ? formatCurrency(pt.amount) : `${naira} ••••`}
        </span>
      </div>
    </div>
  )
}

export function CounterpartyActivityChart({
  transactions,
  range,
}: CounterpartyActivityChartProps) {
  const { visible } = useVisibility()
  const reduce = useReducedMotion()
  const [direction, setDirection] = useState<Direction>("RECEIVED")

  const filteredByDirection = useMemo(
    () =>
      transactions.filter((t) =>
        direction === "RECEIVED" ? t.type === "INCOME" : t.type === "EXPENSE"
      ),
    [transactions, direction]
  )

  const buckets = useMemo(() => {
    const allDates = transactions
      .map((t) => new Date(t.transaction_date))
      .filter((d) => !Number.isNaN(d.getTime()))

    const startBound = range.startDate
      ? new Date(`${range.startDate}T00:00:00`)
      : allDates.length > 0
      ? new Date(Math.min(...allDates.map((d) => d.getTime())))
      : null
    const endBound = range.endDate
      ? new Date(`${range.endDate}T00:00:00`)
      : allDates.length > 0
      ? new Date(Math.max(...allDates.map((d) => d.getTime())))
      : null

    if (!startBound || !endBound || startBound > endBound) return []

    const granularity = chooseGranularity(range, startBound, endBound)
    const map = new Map<string, ActivityBucket>()

    if (granularity === "DAY") {
      const cur = new Date(
        startBound.getFullYear(),
        startBound.getMonth(),
        startBound.getDate()
      )
      const last = new Date(
        endBound.getFullYear(),
        endBound.getMonth(),
        endBound.getDate()
      )
      while (cur <= last) {
        const key = toIsoDate(cur)
        map.set(key, { key, label: formatDate(key), count: 0, amount: 0 })
        cur.setDate(cur.getDate() + 1)
      }
    } else if (granularity === "WEEK") {
      const cur = new Date(`${startOfWeekIso(startBound)}T00:00:00`)
      const last = new Date(`${startOfWeekIso(endBound)}T00:00:00`)
      while (cur <= last) {
        const key = toIsoDate(cur)
        map.set(key, { key, label: `Wk of ${formatDate(key)}`, count: 0, amount: 0 })
        cur.setDate(cur.getDate() + 7)
      }
    } else if (granularity === "MONTH") {
      const cur = new Date(startBound.getFullYear(), startBound.getMonth(), 1)
      const last = new Date(endBound.getFullYear(), endBound.getMonth(), 1)
      while (cur <= last) {
        const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(
          2,
          "0"
        )}`
        map.set(key, {
          key,
          label: cur.toLocaleDateString("en-GB", {
            month: "short",
            year: "numeric",
          }),
          count: 0,
          amount: 0,
        })
        cur.setMonth(cur.getMonth() + 1)
      }
    } else {
      for (let y = startBound.getFullYear(); y <= endBound.getFullYear(); y++) {
        const key = String(y)
        map.set(key, { key, label: key, count: 0, amount: 0 })
      }
    }

    for (const t of filteredByDirection) {
      const d = new Date(t.transaction_date)
      if (Number.isNaN(d.getTime())) continue
      let key = ""
      if (granularity === "DAY") key = toIsoDate(d)
      else if (granularity === "WEEK") key = startOfWeekIso(d)
      else if (granularity === "MONTH") {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      } else {
        key = String(d.getFullYear())
      }

      const bucket = map.get(key)
      if (!bucket) continue
      bucket.count += 1
      bucket.amount += Number(t.amount)
    }

    return Array.from(map.values())
  }, [transactions, filteredByDirection, range])

  const barColor = direction === "RECEIVED" ? "#059669" : "#EA580C"
  const lineColor = direction === "RECEIVED" ? "#0D9488" : "#17211C"

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Counterparty Activity
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Transaction frequency (bars) and monetary volume (line)
          </p>
        </div>

        <div
          role="group"
          aria-label="Activity direction"
          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1"
        >
          {(["RECEIVED", "PAID"] as const).map((dir) => {
            const active = direction === dir
            return (
              <button
                key={dir}
                type="button"
                aria-pressed={active}
                onClick={() => setDirection(dir)}
                className={cn(
                  "relative rounded-lg px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="cp-activity-direction-pill"
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 400, damping: 32 }
                    }
                    className="absolute inset-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-2xs"
                  />
                )}
                <span className="relative z-10">
                  {dir === "RECEIVED" ? "Received" : "Paid"}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {buckets.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-sm text-[var(--text-tertiary)]">
          No {direction === "RECEIVED" ? "incoming" : "outgoing"} counterparty activity in this period.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={buckets}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
              minTickGap={24}
            />
            <YAxis
              yAxisId="left"
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
              tickFormatter={(v) =>
                visible
                  ? `${naira}${Intl.NumberFormat("en-NG", {
                      notation: "compact",
                    }).format(Number(v))}`
                  : ""
              }
            />
            <Tooltip content={<ActivityTooltip visible={visible} />} />
            <Legend />
            <Bar
              yAxisId="left"
              dataKey="count"
              name={direction === "RECEIVED" ? "Incoming Txns" : "Outgoing Txns"}
              fill={barColor}
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="amount"
              name={direction === "RECEIVED" ? "Amount Received" : "Amount Paid"}
              stroke={lineColor}
              strokeWidth={2.25}
              dot={{ r: 3, fill: lineColor }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}