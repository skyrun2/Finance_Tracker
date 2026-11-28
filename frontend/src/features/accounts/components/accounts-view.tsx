"use client"

import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { naira } from "@/constants/app-constants"
import { useAccounts, useDeleteAccount } from "@/hooks/use-accounts"
import { useVisibility } from "@/hooks/use-visibility"
import { AccountCard } from "./account-card"
import { AccountFormDialog } from "./account-form-dialog"
import { AccountsSummary } from "./accounts-summary"

export function AccountsView() {
  const { visible } = useVisibility()
  const mask = (value: string) => (visible ? value : `${naira} ••••••`)

  const { data: accounts, isLoading } = useAccounts()
  const deleteMutation = useDeleteAccount()

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Accounts" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Accounts" description="Manage your bank accounts">
        <AccountFormDialog />
      </PageHeader>

      {(accounts ?? []).length === 0 ? (
        <EmptyState message="No accounts registered" />
      ) : (
        <div className="space-y-6 mt-4">
          <AccountsSummary accounts={accounts ?? []} />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {accounts?.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                mask={mask}
                onDelete={() => deleteMutation.mutate(account.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}