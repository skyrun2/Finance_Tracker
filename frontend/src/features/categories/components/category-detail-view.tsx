"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { DetailPageSkeleton } from "@/components/shared/loading-skeletons"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import { naira } from "@/constants/app-constants"
import { useCategoryDetail } from "@/hooks/use-category-detail"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"
import { useVisibility } from "@/hooks/use-visibility"
import type { Transaction } from "@/types"
import { CategoryActivityChart } from "./category-activity-chart"
import { CategoryOverview } from "./category-overview"
import { CategoryTransactions } from "./category-transactions"
import { buildCategoryTransactionColumns } from "./category-transaction-columns"
import { SubcategoryDistributionChart } from "./subcategory-distribution-chart"
import { SubcategoryOverview } from "./subcategory-overview"

interface CategoryDetailViewProps {
  categoryId: string
}

export function CategoryDetailView({ categoryId }: CategoryDetailViewProps) {
  const { visible } = useVisibility()
  const mask = (value: string) => (visible ? value : `${naira} ••••••`)

  const [range, setRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  })
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<
    string | null
  >(null)
  const [page, setPage] = useState(1)
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null)
  const perPage = 25

  const {
    category,
    categoryType,
    accentColor,
    baseSummary,
    allTransactions,
    isAnalyticsLoading,
    totalIn,
    totalOut,
    subcategoryStats,
    filteredTransactions,
    paginatedRows,
    periodLabel,
  } = useCategoryDetail({
    categoryId,
    range,
    selectedSubcategoryId,
    page,
    perPage,
  })

  const handleRangeChange = (next: DateRangeValue) => {
    setRange(next)
    setPage(1)
  }

  const handleSubcategorySelect = (subcategoryId: string | null) => {
    setSelectedSubcategoryId(subcategoryId)
    setPage(1)
  }

  const { isLoading: isGuardLoading, requirement } = useOnboardingGuard()
  const columns = buildCategoryTransactionColumns(mask)

  if (isAnalyticsLoading || isGuardLoading) {
    return <DetailPageSkeleton />
  }

  if (requirement) {
    return <SetupGatePrompt requirement={requirement} isOpen variant="page" />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      <CategoryOverview
        category={category}
        categoryType={categoryType}
        range={range}
        onRangeChange={handleRangeChange}
        baseSummary={baseSummary}
        periodLabel={periodLabel}
        totalIn={totalIn}
        totalOut={totalOut}
      />

      <CategoryActivityChart
        transactions={allTransactions}
        range={range}
        accentColor={accentColor}
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <SubcategoryDistributionChart
            subcategories={subcategoryStats}
            categoryType={categoryType}
            selectedSubcategoryId={selectedSubcategoryId}
            onSelectSubcategory={handleSubcategorySelect}
          />
        </div>
        <div className="lg:col-span-3">
          <SubcategoryOverview
            subcategories={subcategoryStats}
            selectedSubcategoryId={selectedSubcategoryId}
            onSelectSubcategory={handleSubcategorySelect}
          />
        </div>
      </div>

      <CategoryTransactions
        subcategories={category?.subcategories}
        selectedSubcategoryId={selectedSubcategoryId}
        onSelectSubcategory={handleSubcategorySelect}
        columns={columns}
        rows={paginatedRows}
        total={filteredTransactions.length}
        page={page}
        perPage={perPage}
        onPageChange={setPage}
        onRowClick={setSelectedTransaction}
        isLoading={isAnalyticsLoading}
      />

      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}