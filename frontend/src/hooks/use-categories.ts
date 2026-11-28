"use client"

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  fetchAllTimeSummary,
  fetchAllTransactions,
  fetchCategories,
} from "@/features/categories/services/category-service"
import type { CategoryDistributionItem } from "@/features/categories/components/category-distribution-chart"
import type { ExplorerCategoryItem } from "@/features/categories/components/category-explorer"
import { getCategoryColor, getCategoryType } from "@/utils/category-utils"

export function useCategories() {
  const { data: categories, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  })

  const { data: baseSummary } = useQuery({
    queryKey: ["categories summary"],
    queryFn: fetchAllTimeSummary,
  })

  const { data: allTransactionsResponse } = useQuery({
    queryKey: ["categories txns ranged count"],
    queryFn: fetchAllTransactions,
  })

  const countByCategoryId = useMemo(() => {
    const counts = new Map<string, number>()
    for (const transaction of allTransactionsResponse?.data ?? []) {
      if (!transaction.category_id) continue
      counts.set(
        transaction.category_id,
        (counts.get(transaction.category_id) ?? 0) + 1
      )
    }
    return counts
  }, [allTransactionsResponse?.data])

  const explorerItems: ExplorerCategoryItem[] = useMemo(() => {
    return (categories ?? []).map((category) => {
      const categoryType = getCategoryType(category.type)
      const defaultColor = getCategoryColor(categoryType)

      return {
        id: category.id,
        name: category.name,
        type: categoryType,
        subcategoryCount: category.subcategories?.length ?? 0,
        transactionCount: countByCategoryId.get(category.id) ?? 0,
        isSystem: category.is_system,
        color: category.color || defaultColor,
      }
    })
  }, [categories, countByCategoryId])

  const distributionItems: CategoryDistributionItem[] = useMemo(
    () =>
      explorerItems.map((item) => ({
        id: item.id,
        name: item.name,
        count: item.transactionCount,
        type: item.type,
        color: item.color,
      })),
    [explorerItems]
  )

  const totalCategories = explorerItems.length
  const totalSubcategories = explorerItems.reduce(
    (sum, item) => sum + item.subcategoryCount,
    0
  )
  const mostUsedCategory = [...explorerItems].sort(
    (a, b) => b.transactionCount - a.transactionCount
  )[0]
  const uncategorizedCount = baseSummary?.uncategorized_count ?? 0

  return {
    isLoading,
    explorerItems,
    distributionItems,
    totalCategories,
    totalSubcategories,
    mostUsedCategory,
    uncategorizedCount,
  }
}