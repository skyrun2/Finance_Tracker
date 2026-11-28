import { Landmark, PiggyBank } from "lucide-react"
import { SummaryCard } from "@/components/shared/summary-card"
import type { Account } from "@/types"

interface AccountsSummaryProps {
  accounts: Account[]
}

export function AccountsSummary({ accounts }: AccountsSummaryProps) {
  const combinedBalance = accounts
    .filter((a) => a.is_active && a.include_in_dashboard)
    .reduce((sum, a) => sum + Number(a.balance || 0), 0)
  const activeAccountsCount = accounts.filter((a) => a.is_active).length

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SummaryCard
        index={0}
        title="Combined Balance"
        amount={combinedBalance}
        subtitle="Across active dashboard-included accounts"
        icon={Landmark}
        tone="neutral"
      />
      <SummaryCard
        index={1}
        title="Active Accounts"
        displayValue={String(activeAccountsCount)}
        subtitle="Registered institutions & wallets"
        icon={PiggyBank}
        tone="income"
        maskable={false}
      />
    </div>
  )
}