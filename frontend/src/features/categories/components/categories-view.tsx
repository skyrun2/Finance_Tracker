"use client"

import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { PageHeader } from "@/components/shared/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { useCategories } from "@/hooks/use-categories"
import { CategoriesOverview } from "./categories-overview"
import { CategoryDistributionChart } from "./category-distribution-chart"
import { CategoryExplorer } from "./category-explorer"

export function CategoriesView() {
  const router = useRouter()
  const {
    isLoading,
    explorerItems,
    distributionItems,
    totalCategories,
    totalSubcategories,
    mostUsedCategory,
    uncategorizedCount,
  } = useCategories()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Categories"
          description="Organize and explore how your financial activity is classified."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      <CategoriesOverview
        totalCategories={totalCategories}
        totalSubcategories={totalSubcategories}
        mostUsedCategory={mostUsedCategory}
        uncategorizedCount={uncategorizedCount}
      />

      {/* Category distribution (horizontal bar by transaction count) */}
      <CategoryDistributionChart
        items={distributionItems}
        onSelectCategory={(id) => router.push(`/categories/${id}`)}
      />

      <CategoryExplorer categories={explorerItems} />
    </motion.div>
  )
}