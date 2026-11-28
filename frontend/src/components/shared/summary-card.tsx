"use client"

import { animate, motion } from "motion/react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/utils/cn"
import { naira } from "@/constants/app-constants"; import { formatCurrency } from "@/utils/format-utils"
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
    value: "text-foreground",
    badge: "bg-muted text-primary",
  },
  income: {
    value: "text-income dark:text-primary",
    badge: "bg-income/10 text-income dark:text-primary",
  },
  expense: {
    value: "text-expense dark:text-destructive",
    badge: "bg-expense/10 text-expense dark:text-destructive",
  },
  internal: {
    value: "text-muted-foreground",
    badge: "bg-muted text-muted-foreground",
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
      className="rounded-xl bg-card border border-border p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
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
        <p className="mt-1.5 text-xs text-tertiary-foreground truncate">
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}