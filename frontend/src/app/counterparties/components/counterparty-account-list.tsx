"use client"

import { Landmark } from "lucide-react"
import { formatCurrency, naira } from "@/lib/constants"
import { useVisibility } from "@/hooks/use-visibility"

export interface CounterpartyAccountStat {
  key: string
  label: string
  identifier: string
  // accountType: string
  totalReceived: number
  totalPaid: number
  count: number
}

interface CounterpartyAccountListProps {
  accounts: CounterpartyAccountStat[]
  selectedAccountKey: string | null
  onSelectAccount: (key: string | null) => void
}

export function CounterpartyAccountList({
  accounts,
  selectedAccountKey,
  onSelectAccount,
}: CounterpartyAccountListProps) {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  return (
    <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Associated Accounts
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Click an account to filter the transactions below
          </p>
        </div>

        {selectedAccountKey && (
          <button
            type="button"
            onClick={() => onSelectAccount(null)}
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            All Accounts
          </button>
        )}
      </div>

      <div className="divide-y divide-[var(--border-hairline)] flex-1">
        <button
          type="button"
          onClick={() => onSelectAccount(null)}
          className={`w-full px-5 py-3 flex items-center justify-between text-left text-xs transition-colors ${
            selectedAccountKey === null
              ? "bg-[var(--bg-hover)] font-semibold text-[var(--text-primary)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]/60"
          }`}
        >
          <span>All Accounts ({accounts.length})</span>
          <span className="tabular-nums text-[var(--text-tertiary)]">
            {accounts.reduce((s, a) => s + a.count, 0).toLocaleString()} txns
          </span>
        </button>

        {accounts.length === 0 ? (
          <div className="py-10 text-center text-sm text-[var(--text-tertiary)]">
            No associated accounts recorded
          </div>
        ) : (
          accounts.map((acc) => {
            const active = selectedAccountKey === acc.key
            return (
              <button
                key={acc.key}
                type="button"
                onClick={() => onSelectAccount(active ? null : acc.key)}
                className={`w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                  active
                    ? "bg-[var(--bg-hover)]"
                    : "hover:bg-[var(--bg-hover)]/60"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--accent-primary)] shrink-0">
                    <Landmark className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {acc.label}
                      </span>
                      {/* <span className="inline-flex items-center rounded bg-[var(--bg-elevated)] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] shrink-0">
                        {acc.accountType}
                      </span> */}
                    </div>
                    <div className="mt-0.5 text-xs font-mono text-[var(--text-tertiary)] truncate">
                      {acc.identifier}
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs tabular-nums shrink-0 space-y-0.5">
                  <div className="font-semibold text-[#059669]">
                    +{mask(formatCurrency(acc.totalReceived))}
                  </div>
                  <div className="font-semibold text-[#EA580C]">
                    -{mask(formatCurrency(acc.totalPaid))}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}