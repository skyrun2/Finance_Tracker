"use client"

import { motion, useReducedMotion } from "motion/react"
import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

export type CounterpartyRankingMode = "CONTRIBUTORS" | "DEBTORS"

interface CounterpartyRankingProps {
  value: CounterpartyRankingMode
  onChange: (next: CounterpartyRankingMode) => void
}

const OPTIONS: {
  id: CounterpartyRankingMode
  label: string
  hint: string
  icon: typeof ArrowDownLeft
}[] = [
  {
    id: "CONTRIBUTORS",
    label: "Largest Contributors",
    hint: "Sorted by Total Received, highest first",
    icon: ArrowDownLeft,
  },
  {
    id: "DEBTORS",
    label: "Largest Debtors",
    hint: "Sorted by Total Taken, highest first",
    icon: ArrowUpRight,
  },
]

export function CounterpartyRanking({
  value,
  onChange,
}: CounterpartyRankingProps) {
  const reduce = useReducedMotion()
  const activeOption = OPTIONS.find((o) => o.id === value) ?? OPTIONS[0]

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        role="group"
        aria-label="Counterparty ranking"
        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1"
      >
        {OPTIONS.map((opt) => {
          const active = value === opt.id
          const Icon = opt.icon
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.id)}
              className={cn(
                "relative rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]",
                active
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="counterparty-ranking-pill"
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 400, damping: 32 }
                  }
                  className="absolute inset-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-2xs"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Icon
                  className={cn(
                    "h-3.5 w-3.5",
                    opt.id === "CONTRIBUTORS"
                      ? "text-[#059669]"
                      : "text-[#EA580C]"
                  )}
                />
                {opt.label}
              </span>
            </button>
          )
        })}
      </div>

      <span className="text-xs text-[var(--text-secondary)]">
        {activeOption.hint}
      </span>
    </div>
  )
}