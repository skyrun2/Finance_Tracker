"use client"

import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  fetchCategories,
  fetchCategoryTransactions,
  fetchRangeSummary,
} from "@/features/categories/services/category-service"
import type { SubcategoryStat } from "@/features/categories/components/subcategory-distribution-chart"
import {
  isRangeComplete,
  type DateRangeValue,
} from "@/components/shared/date-range-picker"
import { getCategoryColor, getCategoryType } from "@/utils/category-utils"
import { formatDate } from "@/utils/format-utils"

interface UseCategoryDetailParams {
  categoryId: string
  range: DateRangeValue
  selectedSubcategoryId: string | null
  page: number
  perPage: number
}

export function useCategoryDetail({
  categoryId,
  range,
  selectedSubcategoryId,
  page,
  perPage,
}: UseCategoryDetailParams) {
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  })

  const { data: baseSummary } = useQuery({
    queryKey: ["dashboard-base-summary", range],
    queryFn: () => fetchRangeSummary(range),
  })

  const category = useMemo(
    () =>
      categories?.find(
        (c) =>
          c.id === categoryId ||
          c.name.toLowerCase().replace(/\s+/g, "-") === categoryId.toLowerCase()
      ),
    [categories, categoryId]
  )

  const resolvedCategoryId = category?.id ?? categoryId
  const isRangeReady = isRangeComplete(range)

  // All category transactions in the selected range power the summary, activity chart and subcategory breakdown
  const { data: analyticsResponse, isLoading: isAnalyticsLoading } = useQuery({
    queryKey: ["category-analytics-txns", resolvedCategoryId, range],
    enabled: Boolean(resolvedCategoryId) && isRangeReady,
    queryFn: () => fetchCategoryTransactions(resolvedCategoryId, range),
  })

  const allTransactions = useMemo(
    () => analyticsResponse?.data ?? [],
    [analyticsResponse?.data]
  )

  const categoryType = getCategoryType(category?.type)
  const accentColor = getCategoryColor(categoryType)

  const { totalIn, totalOut } = useMemo(() => {
    let incoming = 0
    let outgoing = 0
    for (const t of allTransactions) {
      if (t.type === "INCOME") incoming += Number(t.amount)
      if (t.type === "EXPENSE") outgoing += Number(t.amount)
    }
    return { totalIn: incoming, totalOut: outgoing }
  }, [allTransactions])

  const subcategoryStats: SubcategoryStat[] = useMemo(() => {
    const stats = new Map<string, SubcategoryStat>()

    for (const sub of category?.subcategories ?? []) {
      stats.set(sub.id, {
        id: sub.id,
        name: sub.name,
        totalIn: 0,
        totalOut: 0,
        count: 0,
      })
    }

    for (const t of allTransactions) {
      const key = t.subcategory_id ?? "__general__"
      const existing = stats.get(key) ?? {
        id: t.subcategory_id ?? null,
        name: t.subcategory_name || "General / Unassigned",
        totalIn: 0,
        totalOut: 0,
        count: 0,
      }
      existing.count += 1
      if (t.type === "INCOME") existing.totalIn += Number(t.amount)
      if (t.type === "EXPENSE") existing.totalOut += Number(t.amount)
      stats.set(key, existing)
    }

    return Array.from(stats.values()).sort(
      (a, b) => b.totalOut + b.totalIn - (a.totalOut + a.totalIn)
    )
  }, [category?.subcategories, allTransactions])

  const filteredTransactions = useMemo(() => {
    if (!selectedSubcategoryId) return allTransactions
    return allTransactions.filter(
      (t) => t.subcategory_id === selectedSubcategoryId
    )
  }, [allTransactions, selectedSubcategoryId])

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * perPage
    return filteredTransactions.slice(start, start + perPage)
  }, [filteredTransactions, page, perPage])

  const periodLabel =
    range.startDate && range.endDate
      ? `${formatDate(range.startDate)} – ${formatDate(range.endDate)}`
      : "All Time"

  return {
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
  }
}