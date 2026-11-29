"use client"

import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import {
  ChartPanelSkeleton,
  SummaryCardsSkeleton,
  TableRowsSkeleton,
} from "@/components/shared/loading-skeletons"
import { PageHeader } from "@/components/shared/page-header"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { useCategories } from "@/hooks/use-categories"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"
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

  const { isLoading: isGuardLoading, requirement } = useOnboardingGuard()

  if (isLoading || isGuardLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Categories"
          description="Organize and explore how your financial activity is classified."
        />
        <SummaryCardsSkeleton count={4} />
        <ChartPanelSkeleton heightClassName="h-72" />
        <TableRowsSkeleton rows={5} />
      </div>
    )
  }

  if (requirement) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Categories"
          description="Organize and explore how your financial activity is classified."
        />
        <SetupGatePrompt requirement={requirement} isOpen variant="page" />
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