"use client"

import { useMemo, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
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
import { formatCurrency, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"
import { cn } from "@/lib/utils"
import type { CounterpartyAccountStat } from "./counterparty-account-list"

interface CounterpartyAccountBarChartProps {
  accounts: CounterpartyAccountStat[]
  selectedAccountKey: string | null
  onSelectAccount: (key: string | null) => void
}

type Direction = "RECEIVED" | "PAID"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function AccountBarTooltip({ active, payload, direction, visible }: any) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] px-3.5 py-2.5 shadow-md text-xs space-y-1">
      <div className="font-semibold text-[var(--text-primary)]">{item.displayName}</div>
      <div className="font-mono text-[11px] text-[var(--text-tertiary)]">
        {item.identifier}
      </div>
      <div className="text-[var(--text-secondary)] tabular-nums pt-0.5">
        {direction === "RECEIVED" ? "Received" : "Paid"}:{" "}
        <span className="font-semibold text-[var(--text-primary)]">
          {visible ? formatCurrency(item.value) : `${naira} ••••`}
        </span>
      </div>
    </div>
  )
}

export function CounterpartyAccountBarChart({
  accounts,
  selectedAccountKey,
  onSelectAccount,
}: CounterpartyAccountBarChartProps) {
  const { visible } = useVisibility()
  const reduce = useReducedMotion()
  const [direction, setDirection] = useState<Direction>("RECEIVED")

  const sortedData = useMemo(() => {
    return [...accounts]
      .map((acc) => ({
        key: acc.key,
        displayName:
          acc.identifier && acc.identifier !== "Primary Account"
            ? `${acc.label} (${acc.identifier.slice(-4)})`
            : acc.label,
        identifier: acc.identifier,
        value: direction === "RECEIVED" ? acc.totalReceived : acc.totalPaid,
      }))
      .sort((a, b) => b.value - a.value)
  }, [accounts, direction])

  const barColor = direction === "RECEIVED" ? "#059669" : "#EA580C"
  const chartHeight = Math.max(220, sortedData.length * 46)

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5 flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Account Activity
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Comparison across associated accounts
          </p>
        </div>

        <div
          role="group"
          aria-label="Account bar metric"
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
                  "relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="cp-account-bar-pill"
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

      {sortedData.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-[var(--text-tertiary)]">
          No associated account activity in this period.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={sortedData}
            layout="vertical"
            margin={{ top: 4, right: 86, left: 8, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
              stroke="var(--border-hairline)"
            />
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
              tickFormatter={(v) =>
                visible
                  ? `${naira}${Intl.NumberFormat("en-NG", {
                      notation: "compact",
                    }).format(Number(v))}`
                  : ""
              }
            />
            <YAxis
              type="category"
              dataKey="displayName"
              width={135}
              tick={{ fontSize: 11, fill: "var(--text-primary)" }}
            />
            <Tooltip
              content={
                <AccountBarTooltip direction={direction} visible={visible} />
              }
              cursor={{ fill: "var(--bg-hover)" }}
            />
            <Bar
              dataKey="value"
              radius={[0, 6, 6, 0]}
              barSize={22}
              onClick={(entry) => {
                if (entry?.key) {
                  onSelectAccount(
                    selectedAccountKey === entry.key ? null : entry.key
                  )
                }
              }}
              className="cursor-pointer"
            >
              {sortedData.map((entry) => {
                const dimmed =
                  selectedAccountKey !== null &&
                  selectedAccountKey !== entry.key
                return (
                  <Cell
                    key={entry.key}
                    fill={barColor}
                    fillOpacity={dimmed ? 0.35 : 1}
                  />
                )
              })}
              <LabelList
                dataKey="value"
                position="right"
                formatter={(v: unknown) =>
                  visible
                    ? `${naira}${Intl.NumberFormat("en-NG", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(Number(v ?? 0))}`
                    : "••••"
                }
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