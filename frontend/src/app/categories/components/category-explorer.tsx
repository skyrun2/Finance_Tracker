"use client"

import Link from "next/link"
import { motion } from "motion/react"
import {
  ArrowDownLeft,
  ArrowUpRight,
  Layers,
  Tag,
  Trash2,
  ArrowUpRightFromSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/EmptyState"

export interface ExplorerCategoryItem {
  id: string
  name: string
  type: "INCOME" | "EXPENSE" | "OTHER"
  subcategoryCount: number
  transactionCount: number
  isSystem: boolean
  color: string
}

interface CategoryExplorerProps {
  categories: ExplorerCategoryItem[]
  onDelete?: (id: string) => void
}

const TYPE_META = {
  EXPENSE: {
    label: "Expense",
    badge: "bg-expense/10 text-expense",
    icon: ArrowUpRight,
  },
  INCOME: {
    label: "Income",
    badge: "bg-income/10 text-income",
    icon: ArrowDownLeft,
  },
  OTHER: {
    label: "Other",
    badge: "bg-muted text-muted-foreground",
    icon: Layers,
  },
} as const

export function CategoryExplorer({
  categories,
  onDelete,
}: CategoryExplorerProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Explore Categories
        </h2>
        <p className="text-xs text-muted-foreground">
          Browse your categories and explore their associated financial activity.
        </p>
      </div>

      {categories.length === 0 ? (
        <EmptyState message="No categories configured yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category, index) => {
            const meta = TYPE_META[category.type] ?? TYPE_META.OTHER
            const Icon = meta.icon
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: Math.min(index * 0.03, 0.24),
                  ease: "easeOut",
                }}
                className="group relative rounded-xl bg-card border border-border transition-all hover:bg-accent/60 hover:border-primary/40"
              >
                <Link
                  href={`/categories/${category.id}`}
                  className="block p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-caption font-medium ${meta.badge}`}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>

                    <ArrowUpRightFromSquare className="h-3.5 w-3.5 text-tertiary-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: category.color }}
                      />
                      <h3 className="text-base font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {category.name}
                      </h3>
                    </div>
                    <p className="text-xs text-tertiary-foreground flex items-center gap-1.5">
                      <Tag className="h-3 w-3" />
                      {category.subcategoryCount}{" "}
                      {category.subcategoryCount === 1 ? "subcategory" : "subcategories"}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border flex items-baseline justify-between">
                    <span className="text-xl font-semibold tabular-nums text-foreground">
                      {category.transactionCount.toLocaleString()}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Transactions
                    </span>
                  </div>
                </Link>

                {!category.isSystem && onDelete && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${category.name}`}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      onDelete(category.id)
                    }}
                    className="absolute top-3.5 right-3.5 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </section>
  )
}