"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ShimmerBlock } from "@/components/shared/loading-skeletons"
import { PageHeader } from "@/components/shared/page-header"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { Button } from "@/components/ui/button"
import { naira } from "@/constants/app-constants"
import {
  useAccounts,
  useDeleteAccount,
  useDeleteAllAccounts,
} from "@/hooks/use-accounts"
import type { Account } from "@/types"
import { useVisibility } from "@/hooks/use-visibility"
import { AccountCard } from "./account-card"
import { AccountFormDialog } from "./account-form-dialog"
import { AccountsSummary } from "./accounts-summary"

export function AccountsView() {
  const { visible } = useVisibility()
  const mask = (value: string) => (visible ? value : `${naira} ••••••`)

  const { data: accounts, isLoading } = useAccounts()
  const [accountPendingDelete, setAccountPendingDelete] =
    useState<Account | null>(null)
  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false)

  const deleteAccountMutation = useDeleteAccount({
    onSuccess: () => setAccountPendingDelete(null),
  })
  const deleteAllAccountsMutation = useDeleteAllAccounts({
    onSuccess: () => setIsDeleteAllOpen(false),
  })

  const handleConfirmDeleteAccount = () => {
    if (accountPendingDelete) {
      deleteAccountMutation.mutate(accountPendingDelete.id)
    }
  }
  const handleConfirmDeleteAll = () => deleteAllAccountsMutation.mutate()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Accounts" description="Manage your bank accounts" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ShimmerBlock key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ShimmerBlock key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Accounts" description="Manage your bank accounts">
        <div className="flex items-center gap-2">
          <AccountFormDialog />
        </div>
      </PageHeader>

      {(accounts ?? []).length === 0 ? (
        <div className="mt-4">
          <SetupGatePrompt
            requirement="account"
            isOpen
            variant="page"
            actionSlot={<AccountFormDialog triggerLabel="Add Account" />}
          />
        </div>
      ) : (
        <div className="space-y-6 mt-4">
          <AccountsSummary accounts={accounts ?? []} />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {accounts?.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                mask={mask}
                onDelete={() => setAccountPendingDelete(account)}
              />
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={accountPendingDelete !== null}
        title="Delete this account?"
        description={`"${accountPendingDelete?.name ?? ""}" and every transaction linked to it will be permanently removed from your records. This cannot be undone.`}
        confirmLabel="Delete account"
        isPending={deleteAccountMutation.isPending}
        onConfirm={handleConfirmDeleteAccount}
        onClose={() => setAccountPendingDelete(null)}
      />

      <ConfirmDialog
        isOpen={isDeleteAllOpen}
        title="Delete all accounts?"
        description="Every account and every transaction in your records will be permanently removed. This cannot be undone."
        confirmLabel="Delete everything"
        isPending={deleteAllAccountsMutation.isPending}
        onConfirm={handleConfirmDeleteAll}
        onClose={() => setIsDeleteAllOpen(false)}
      />
    </div>
  )
}