"use client"

import { Tags, FolderTree, Flame, HelpCircle } from "lucide-react"
import { SummaryCard } from "@/components/shared/summary-card"

interface CategorySummaryCardsProps {
  totalCategories: number
  totalSubcategories: number
  mostUsedCategory: string
  mostUsedCount: number
  uncategorizedCount: number
}

export function CategorySummaryCards({
  totalCategories,
  totalSubcategories,
  mostUsedCategory,
  mostUsedCount,
  uncategorizedCount,
}: CategorySummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        index={0}
        title="Total Categories"
        displayValue={totalCategories.toLocaleString()}
        subtitle="Active classification groups"
        icon={Tags}
        tone="neutral"
        maskable={false}
      />
      <SummaryCard
        index={1}
        title="Total Subcategories"
        displayValue={totalSubcategories.toLocaleString()}
        subtitle="Combined nested segments"
        icon={FolderTree}
        tone="neutral"
        maskable={false}
      />
      <SummaryCard
        index={2}
        title="Most Used Category"
        displayValue={mostUsedCategory || "—"}
        subtitle={
          mostUsedCount > 0
            ? `${mostUsedCount.toLocaleString()} transactions`
            : "No activity recorded"
        }
        icon={Flame}
        tone="income"
        maskable={false}
      />
      <SummaryCard
        index={3}
        title="Uncategorized"
        displayValue={uncategorizedCount.toLocaleString()}
        subtitle="Transactions needing review"
        icon={HelpCircle}
        tone={uncategorizedCount > 0 ? "expense" : "neutral"}
        maskable={false}
      />
    </div>
  )
}