"use client"

import { formatCurrency, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"

interface TooltipEntry {
  name?: string
  value?: number | string
  color?: string
}

interface ChartTooltipProps {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string
}

export function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  const { visible } = useVisibility()
  if (!active || !payload || payload.length === 0) return null

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] px-3.5 py-2.5 shadow-md text-xs space-y-1.5">
      {label && (
        <div className="font-medium text-[var(--text-primary)] border-b border-[var(--border-hairline)] pb-1">
          {label}
        </div>
      )}
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: entry.color || "#059669" }}
            />
            {entry.name}
          </span>
          <span className="font-semibold tabular-nums text-[var(--text-primary)]">
            {visible ? formatCurrency(Number(entry.value ?? 0)) : `${naira} ••••`}
          </span>
        </div>
      ))}
    </div>
  )
}