"use client"

import { useCallback, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "motion/react"
import { TableRowsSkeleton } from "@/components/shared/loading-skeletons"
import { PageHeader } from "@/components/shared/page-header"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"
import { useTransactions } from "@/hooks/use-transactions"
import type { Transaction } from "@/types"
import { TransactionsList } from "./transactions-list"
import { TransactionsSearchBar } from "./transactions-search-bar"

export function TransactionsView() {
  const searchParams = useSearchParams()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null)
  const perPage = 25

  useEffect(() => {
    const searchParam = searchParams.get("search")
    const startDateParam = searchParams.get("start_date")
    const endDateParam = searchParams.get("end_date")
    if (searchParam) setSearch(searchParam)
    if (startDateParam) setStartDate(startDateParam)
    if (endDateParam) setEndDate(endDateParam)
  }, [searchParams])

  const { activeRows, totalCount, isLoading, isFetching, isError } =
    useTransactions({ page, perPage, search, startDate, endDate })
  const { isLoading: isGuardLoading, requirement } = useOnboardingGuard()

  const handleSearchChange = useCallback((next: string) => {
    setSearch(next)
    setPage(1)
  }, [])

  const handleDateRangeChange = useCallback(
    (nextStart: string, nextEnd: string) => {
      setStartDate(nextStart)
      setEndDate(nextEnd)
      setPage(1)
    },
    []
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-5"
    >
      <PageHeader
        title="Transactions"
        description="View and explore your complete financial transaction history."
      />

      {isGuardLoading ? (
        <TableRowsSkeleton rows={8} />
      ) : requirement ? (
        <SetupGatePrompt requirement={requirement} isOpen variant="page" />
      ) : (
        <>
          <TransactionsSearchBar
            search={search}
            onSearchChange={handleSearchChange}
            startDate={startDate}
            endDate={endDate}
            onDateRangeChange={handleDateRangeChange}
            isFetching={isFetching}
          />

          <TransactionsList
            rows={activeRows}
            isLoading={isLoading}
            isError={isError}
            page={page}
            perPage={perPage}
            total={totalCount}
            searchQuery={search}
            onClearSearch={() => {
              setSearch("")
              setPage(1)
            }}
            onPageChange={setPage}
            onSelectTransaction={(transaction) =>
              setSelectedTransaction(transaction)
            }
          />
        </>
      )}

      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}