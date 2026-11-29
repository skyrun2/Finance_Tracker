"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { DetailPageSkeleton } from "@/components/shared/loading-skeletons"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { TransactionDetailDrawer } from "@/components/shared/transaction-detail-drawer"
import type { DateRangeValue } from "@/components/shared/date-range-picker"
import { naira } from "@/constants/app-constants"
import { useCounterpartyDetail } from "@/hooks/use-counterparty-detail"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"
import { useVisibility } from "@/hooks/use-visibility"
import type { Transaction } from "@/types"
import { CounterpartyAccountBarChart } from "./counterparty-account-bar-chart"
import { CounterpartyAccountList } from "./counterparty-account-list"
import { CounterpartyActivityChart } from "./counterparty-activity-chart"
import { CounterpartyOverview } from "./counterparty-overview"
import { CounterpartyTransactions } from "./counterparty-transactions"
import { buildCounterpartyTransactionColumns } from "./counterparty-transaction-columns"

interface CounterpartyDetailViewProps {
  counterpartyId: string
}

export function CounterpartyDetailView({
  counterpartyId,
}: CounterpartyDetailViewProps) {
  const { visible } = useVisibility()
  const mask = (value: string) => (visible ? value : `${naira} ••••••`)

  const [range, setRange] = useState<DateRangeValue>({
    preset: "ALL",
    startDate: "",
    endDate: "",
  })
  const [selectedAccountKey, setSelectedAccountKey] = useState<string | null>(
    null
  )
  const [page, setPage] = useState(1)
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null)
  const perPage = 25

  const {
    counterpartyName,
    isLoading,
    rangedTransactions,
    totalReceived,
    totalPaid,
    associatedAccounts,
    filteredTransactions,
    paginatedRows,
    periodLabel,
  } = useCounterpartyDetail({
    counterpartyId,
    range,
    selectedAccountKey,
    page,
    perPage,
  })

  const handleRangeChange = (next: DateRangeValue) => {
    setRange(next)
    setPage(1)
  }

  const handleAccountSelect = (key: string | null) => {
    setSelectedAccountKey(key)
    setPage(1)
  }

  const { isLoading: isGuardLoading, requirement } = useOnboardingGuard()
  const columns = buildCounterpartyTransactionColumns(mask)

  if (isLoading || isGuardLoading) {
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
      <CounterpartyOverview
        name={counterpartyName}
        accountCount={associatedAccounts.length}
        range={range}
        onRangeChange={handleRangeChange}
        periodLabel={periodLabel}
        totalPaid={totalPaid}
        totalReceived={totalReceived}
      />

      <CounterpartyActivityChart
        transactions={rangedTransactions}
        range={range}
      />

      {/* Associated accounts list and horizontal bar comparison */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <CounterpartyAccountList
            accounts={associatedAccounts}
            selectedAccountKey={selectedAccountKey}
            onSelectAccount={handleAccountSelect}
          />
        </div>
        <div className="lg:col-span-3">
          <CounterpartyAccountBarChart
            accounts={associatedAccounts}
            selectedAccountKey={selectedAccountKey}
            onSelectAccount={handleAccountSelect}
          />
        </div>
      </div>

      <CounterpartyTransactions
        counterpartyName={counterpartyName}
        associatedAccounts={associatedAccounts}
        selectedAccountKey={selectedAccountKey}
        onAccountSelect={handleAccountSelect}
        columns={columns}
        rows={paginatedRows}
        isLoading={isLoading}
        total={filteredTransactions.length}
        page={page}
        perPage={perPage}
        onPageChange={setPage}
        onRowClick={(transaction) => setSelectedTransaction(transaction)}
      />

      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </motion.div>
  )
}