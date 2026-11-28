"use client"

import { animate, motion } from "motion/react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCurrency, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"
import { useEffect, useState } from "react"

export type SemanticTone = "neutral" | "income" | "expense" | "internal"

interface SummaryCardProps {
  title: string
  amount?: number
  displayValue?: string
  subtitle?: string
  icon?: LucideIcon
  tone?: SemanticTone
  index?: number
  maskable?: boolean
}

const TONE_STYLES: Record<SemanticTone, { value: string; badge: string }> = {
  neutral: {
    value: "text-[var(--text-primary)]",
    badge: "bg-[var(--bg-elevated)] text-[var(--accent-primary)]",
  },
  income: {
    value: "text-[#059669] dark:text-[#10B981]",
    badge: "bg-[#059669]/10 text-[#059669] dark:text-[#10B981]",
  },
  expense: {
    value: "text-[#EA580C] dark:text-[#F97316]",
    badge: "bg-[#EA580C]/10 text-[#EA580C] dark:text-[#F97316]",
  },
  internal: {
    value: "text-[var(--text-secondary)]",
    badge: "bg-[var(--bg-elevated)] text-[var(--text-secondary)]",
  },
}

export function SummaryCard({
  title,
  amount,
  displayValue,
  subtitle,
  icon: Icon,
  tone = "neutral",
  index = 0,
  maskable = true,
}: SummaryCardProps) {
  const { visible } = useVisibility()
  const styles = TONE_STYLES[tone]

  const rawText = displayValue !== undefined ? displayValue : formatCurrency(amount ?? 0)
  const shownText = maskable && !visible ? `${naira} ••••••` : rawText

  // const [display, setDisplay] = useState(amount);
  // useEffect(() => {
  //   console.log({amount}); 
  //   // setDisplay(amount)
  // }, [amount]);

  
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04, ease: "easeOut" }}
      className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5 transition-colors hover:border-[var(--accent-primary)]/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
          {title}
        </span>
        {Icon && (
          <span className={cn("p-2 rounded-lg", styles.badge)}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>

      <div
        className={cn(
          "mt-3 text-2xl font-semibold tracking-tight tabular-nums",
          styles.value
        )}
      >
        {shownText}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-xs text-[var(--text-tertiary)] truncate">
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}