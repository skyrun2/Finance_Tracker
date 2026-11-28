"use client"

import { Building2, User, Wallet } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"

interface CounterpartyDetailsHeaderProps {
  name: string
  accountType: string
  accountCount: number
  primaryIdentifier?: string | null
}

export function CounterpartyDetailsHeader({
  name,
  accountType,
  accountCount,
  primaryIdentifier,
}: CounterpartyDetailsHeaderProps) {
  const Icon =
    accountType === "Business"
      ? Building2
      : accountType === "Wallet"
      ? Wallet
      : User

  return (
    <PageHeader
      title={name}
      description="External financial activity, linked accounts, and transaction history"
      breadcrumbs={[
        { label: "Counterparties", href: "/counterparties" },
        { label: name },
      ]}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
          <Icon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          {accountType}
        </span>
        <span className="inline-flex items-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
          {accountCount} {accountCount === 1 ? "account" : "accounts"}
        </span>
        {primaryIdentifier && (
          <span className="inline-flex items-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] px-3 py-1 text-xs font-mono text-[var(--text-tertiary)]">
            {primaryIdentifier}
          </span>
        )}
      </div>
    </PageHeader>
  )
}