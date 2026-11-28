"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { useCounterparties } from "@/hooks/use-counterparties"
import { CounterpartiesOverview } from "./counterparties-overview"
import {
  CounterpartyRanking,
  type CounterpartyRankingMode,
} from "./counterparty-ranking"
import { CounterpartySearch } from "./counterparty-search"
import { CounterpartyTable } from "./counterparty-table"

export function CounterpartiesView() {
  const router = useRouter()
  const [ranking, setRanking] =
    useState<CounterpartyRankingMode>("CONTRIBUTORS")
  const [searchQuery, setSearchQuery] = useState("")
  const [page, setPage] = useState(1)
  const perPage = 25

  const {
    isLoading,
    totalCounterparties,
    totalReceivedAll,
    totalPaidAll,
    filteredCount,
    paginatedRows,
  } = useCounterparties({ ranking, searchQuery, page, perPage })

  const handleRankingChange = (next: CounterpartyRankingMode) => {
    setRanking(next)
    setPage(1)
  }

  const handleSearchChange = useCallback((next: string) => {
    setSearchQuery(next)
    setPage(1)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="space-y-6"
    >
      <CounterpartiesOverview
        totalCounterparties={totalCounterparties}
        totalReceived={totalReceivedAll}
        totalPaid={totalPaidAll}
      />

      {/* Largest contributors / largest debtors selector */}
      <CounterpartyRanking value={ranking} onChange={handleRankingChange} />

      <CounterpartySearch
        value={searchQuery}
        onDebouncedChange={handleSearchChange}
        totalMatches={filteredCount}
      />

      <CounterpartyTable
        rows={paginatedRows}
        isLoading={isLoading}
        page={page}
        perPage={perPage}
        total={filteredCount}
        onPageChange={setPage}
        onSelectRow={(row) => router.push(`/counterparties/${row.id}`)}
      />
    </motion.div>
  )
}