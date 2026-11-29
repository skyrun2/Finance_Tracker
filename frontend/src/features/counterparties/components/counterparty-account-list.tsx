"use client"

import { Landmark } from "lucide-react"
import { naira } from "@/constants/app-constants"; import { formatCurrency } from "@/utils/format-utils"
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
    <div className="rounded-xl bg-card border border-border overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Associated Accounts
          </h2>
          <p className="text-xs text-muted-foreground">
            Click an account to filter the transactions below
          </p>
        </div>

        {selectedAccountKey && (
          <button
            type="button"
            onClick={() => onSelectAccount(null)}
            className="text-xs font-medium text-primary hover:underline"
          >
            All Accounts
          </button>
        )}
      </div>

      <div className="divide-y divide-border flex-1">
        <button
          type="button"
          onClick={() => onSelectAccount(null)}
          className={`w-full px-5 py-3 flex items-center justify-between text-left text-xs transition-colors ${
            selectedAccountKey === null
              ? "bg-accent font-semibold text-foreground"
              : "text-muted-foreground hover:bg-accent/60"
          }`}
        >
          <span>All Accounts ({accounts.length})</span>
          <span className="tabular-nums text-tertiary-foreground">
            {accounts.reduce((s, a) => s + a.count, 0).toLocaleString()} txns
          </span>
        </button>

        {accounts.length === 0 ? (
          <div className="py-10 text-center text-sm text-tertiary-foreground">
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
                    ? "bg-accent"
                    : "hover:bg-accent/60"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 p-2 rounded-lg bg-muted text-primary shrink-0">
                    <Landmark className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">
                        {acc.label}
                      </span>
                      {/* <span className="inline-flex items-center rounded bg-muted border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground shrink-0">
                        {acc.accountType}
                      </span> */}
                    </div>
                    <div className="mt-0.5 text-xs font-mono text-tertiary-foreground truncate">
                      {acc.identifier}
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs tabular-nums shrink-0 space-y-0.5">
                  <div className="font-semibold text-income">
                    +{mask(formatCurrency(acc.totalReceived))}
                  </div>
                  <div className="font-semibold text-expense">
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