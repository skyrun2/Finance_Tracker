"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api } from "@/lib/api-client"
import type {
  Category,
  DashboardSummary,
  PaginatedResponse,
  Transaction,
} from "@/types"

import { PageHeader } from "@/components/shared/page-header"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"
import {
  CategoryDistributionChart,
  type CategoryDistributionItem,
} from "./components/category-distribution-chart"
import {
  CategoryExplorer,
  type ExplorerCategoryItem,
} from "./components/category-explorer"
import { CategoriesOverview } from "@/components/sections/categories/CategoriesOverview"
import { DateRangeValue } from "@/components/shared/date-range-picker"
import { getCategoryColor, getCategoryType } from "@/utils/category-utils"; import { getDateTimeRange } from "@/utils/date-utils"
import { fetchAllPages } from "@/utils/fetch-all-pages"



export default function CategoriesPage() {
  const router = useRouter()

  
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => api.get("/api/v1/categories"),
  })

  const { data: baseSummary } = useQuery<DashboardSummary>({
    queryKey: ["categories summary"],
    queryFn: () =>{ 
      return api.get(`/api/v1/dashboard/summary?get_all=true`)
    },
  })

  // Fetch all non-internal transactions to compute accurate per-category transaction counts across full history
  const { data: allTransactionsResponse } = useQuery<PaginatedResponse<Transaction>>({
    queryKey: ["categories txns ranged count"],
    queryFn: () =>  fetchAllPages<Transaction>((page) => {
      const params = new URLSearchParams({
        page: String(page),
        per_page: "200",
        uncategorized_only: "false",
      });
      return api.get(`/api/v1/transactions?${params}`);
    }),
  })

  
  
  
  const countByCategoryId = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of allTransactionsResponse?.data ?? []) {
      if (!t.category_id) continue
      map.set(t.category_id, (map.get(t.category_id) ?? 0) + 1)
    }
    return map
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
      explorerItems.map((c) => ({
        id: c.id,
        name: c.name,
        count: c.transactionCount,
        type: c.type,
        color: c.color,
      })),
    [explorerItems]
  )

  const totalCategories = explorerItems.length
  const totalSubcategories = explorerItems.reduce(
    (sum, c) => sum + c.subcategoryCount,
    0
  )
  const mostUsed = [...explorerItems].sort(
    (a, b) => b.transactionCount - a.transactionCount
  )[0]
  const uncategorizedCount = baseSummary?.uncategorized_count ?? 0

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
      {/* 1. Page Header */}
      <CategoriesOverview
        totalCategories={totalCategories} 
        totalSubcategories={totalSubcategories} 
        mostUsedCategory={mostUsed}
        uncategorizedCount={uncategorizedCount}
      />
      {/* 3. Category Distribution Chart (Horizontal Bar by Transaction Count) */}
      <CategoryDistributionChart
        items={distributionItems}
        onSelectCategory={(id) => router.push(`/categories/${id}`)}
      />

      {/* 4. Category Explorer */}
      <CategoryExplorer
        categories={explorerItems}
        
      />
    </motion.div>
  )
}
