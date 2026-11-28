"use client"

import { ArrowDownLeft, ArrowUpRight, Layers } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"

interface CategoryDetailsHeaderProps {
  name: string
  type: "INCOME" | "EXPENSE" | "OTHER"
  color?: string | null
}

const TYPE_CONFIG = {
  EXPENSE: {
    label: "Expense",
    badge: "bg-[#EA580C]/10 text-[#EA580C]",
    icon: ArrowUpRight,
    description: (name: string) =>
      `Explore your ${name} transactions, spending patterns, and subcategory activity.`,
  },
  INCOME: {
    label: "Income",
    badge: "bg-[#059669]/10 text-[#059669]",
    icon: ArrowDownLeft,
    description: (name: string) =>
      `Explore your ${name} inflows, earning cadence, and subcategory breakdown.`,
  },
  OTHER: {
    label: "Other",
    badge: "bg-[var(--bg-elevated)] text-[var(--text-secondary)]",
    icon: Layers,
    description: (name: string) =>
      `Explore your ${name} activity, frequency trends, and subcategory movements.`,
  },
} as const

export function CategoryDetailsHeader({
  name,
  type,
  color,
}: CategoryDetailsHeaderProps) {
  const config = TYPE_CONFIG[type] ?? TYPE_CONFIG.OTHER
  const Icon = config.icon

  return (
    <PageHeader
      title={name}
      description={config.description(name)}
      breadcrumbs={[
        { label: "Categories", href: "/categories" },
        { label: name },
      ]}
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1.5">
        <span
          className="h-2.5 w-2.5 rounded-full shrink-0"
          style={{
            backgroundColor:
              color || (type === "INCOME" ? "#059669" : type === "EXPENSE" ? "#EA580C" : "#0D9488"),
          }}
        />
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${config.badge}`}
        >
          <Icon className="h-3 w-3" />
          {config.label}
        </span>
      </div>
    </PageHeader>
  )
}