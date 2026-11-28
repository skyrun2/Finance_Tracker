"use client"

import { use, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api-client"
import type {
  Category,
  DashboardSummary,
  PaginatedResponse,
  Transaction,
} from "@/types"
import { naira } from "@/constants/app-constants"; import { formatCurrency, formatDate, formatDateTime } from "@/utils/format-utils"

import {
  
  isRangeComplete,
  type DateRangeValue,
} from "@/components/shared/date-range-picker"
import {  type DataColumn } from "@/components/shared/data-table"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import { useVisibility } from "@/hooks/use-visibility"
import { CategoryActivityChart } from "../components/category-activity-chart"
import {
  SubcategoryDistributionChart,
  type SubcategoryStat,
} from "../components/subcategory-distribution-chart"
import { SubcategoryOverview } from "../components/subcategory-overview"
import { applyDateRangeParams } from "@/utils/date-utils"; import { getCategoryColor, getCategoryType } from "@/utils/category-utils"
import { CategoryOverview } from "@/components/sections/categories/CategoryOverview"
import { CategoryTransactions } from "@/components/sections/categories/CategoryTransactions"
import { fetchAllPages } from "@/utils/fetch-all-pages"

export default function CategoryDetailPage({
  params,
}: {
  params: Promise<{ categoryId: string }>
}) {
  const { categoryId } = use(params)
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  const [range, setRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  })
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | null>(
    null
  )
  const [page, setPage] = useState(1)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => api.get("/api/v1/categories"),
  })

  const { data: baseSummary } = useQuery<DashboardSummary>({
    queryKey: ["dashboard-base-summary",range],
    queryFn: () => { 
      const params = new URLSearchParams
      const qs = applyDateRangeParams(params,range)
      return api.get(`/api/v1/dashboard/summary?${qs}`)
    },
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
  const rangeReady = isRangeComplete(range)

  // Fetch all category transactions in the selected date range to power summary cards, dual-axis chart, and subcategory breakdown
  const { data: analyticsRes, isLoading: analyticsLoading } = useQuery<
    PaginatedResponse<Transaction>
  >({
    queryKey: [
      "category-analytics-txns",
      resolvedCategoryId,
      range,
    ],
    enabled: Boolean(resolvedCategoryId) && rangeReady,
    queryFn: () => fetchAllPages<Transaction>((page)=>{
      const params = new URLSearchParams({
        page:String(page),
        category_id: resolvedCategoryId,
        per_page: "200",
      })
      const qs = applyDateRangeParams(params,range)
      return api.get(`/api/v1/transactions?${qs}`)
    }),
  })
  
  const allTransactions = useMemo(
    () =>
      (analyticsRes?.data ?? []),
    [analyticsRes?.data]
  )

  // useEffect(()=>{
  //   console.log({allTxns});
    
  // },[allTxns])
  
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
    const map = new Map<string, SubcategoryStat>()

    for (const sub of category?.subcategories ?? []) {
      map.set(sub.id, {
        id: sub.id,
        name: sub.name,
        totalIn: 0,
        totalOut: 0,
        count: 0,
      })
    }

    for (const t of allTransactions) {
      const key = t.subcategory_id ?? "__general__"
      const existing = map.get(key) ?? {
        id: t.subcategory_id ?? null,
        name: t.subcategory_name || "General / Unassigned",
        totalIn: 0,
        totalOut: 0,
        count: 0,
      }
      existing.count += 1
      if (t.type === "INCOME") existing.totalIn += Number(t.amount)
      if (t.type === "EXPENSE") existing.totalOut += Number(t.amount)
      map.set(key, existing)
    }

    return Array.from(map.values()).sort(
      (a, b) => b.totalOut + b.totalIn - (a.totalOut + a.totalIn)
    )
  }, [category?.subcategories, allTransactions])

  const filteredTransactions = useMemo(() => {
    if (!selectedSubcategoryId) return allTransactions
    return allTransactions.filter(
      (t) => t.subcategory_id === selectedSubcategoryId
    )
  }, [allTransactions, selectedSubcategoryId])

  const perPage = 25
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * perPage
    return filteredTransactions.slice(start, start + perPage)
  }, [filteredTransactions, page])

  const periodLabel =
    range.startDate && range.endDate
      ? `${formatDate(range.startDate)} – ${formatDate(range.endDate)}`
      : "All Time"

  const handleRangeChange = (next: DateRangeValue) => {
    setRange(next)
    setPage(1)
  }

  const handleSubcategorySelect = (subId: string | null) => {
    setSelectedSubcategoryId(subId)
    setPage(1)
  }

  const columns: DataColumn<Transaction>[] = [
    {
      key: "date",
      header: "Date",
      render: (t) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDateTime(t.transaction_date)}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (t) => (
        <div className="max-w-xs truncate font-medium text-foreground">
          {t.description}
        </div>
      ),
    },
    {
      key: "counterparty",
      header: "Counterparty",
      render: (t) =>
        t.counterparty_id && t.counterparty_name ? (
          <Link
            href={`/counterparties/${t.counterparty_id}`}
            onClick={(e) => e.stopPropagation()}
            className="text-xs font-medium text-primary hover:underline capitalize"
          >
            {t.counterparty_name}
          </Link>
        ) : (
          <span className="text-xs text-muted-foreground capitalize">
            {t.counterparty_name || "—"}
          </span>
        ),
    },
    {
      key: "subcategory",
      header: "Subcategory",
      render: (t) => (
        <span className="text-xs text-muted-foreground capitalize">
          {t.subcategory_name || "—"}
        </span>
      ),
    },
    {
      key: "bank",
      header: "Bank",
      render: (t) => (
        <span className="text-xs text-muted-foreground">
          {t.bank_name || "—"}
        </span>
      ),
    },
    {
      key: "provider",
      header: "Provider",
      render: (t) => (
        <span className="text-xs text-muted-foreground">
          {t.provider_name || "—"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (t) => (
        <span
          className={`font-semibold tabular-nums whitespace-nowrap ${
            t.type === "EXPENSE" ? "text-expense" : "text-income"
          }`}
        >
          {mask(`${t.type === "EXPENSE" ? "-" : "+"}${formatCurrency(t.amount)}`)}
        </span>
      ),
    },
  ]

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
        isLoading={analyticsLoading}
      />

      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}