"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "motion/react"
import { X } from "lucide-react"
import type { Transaction } from "@/types"
import { naira } from "@/constants/app-constants"; import { formatCurrency, formatDateTime } from "@/utils/format-utils"
import { isSelfTransfer } from "@/utils/transaction-utils"
import { useVisibility } from "@/hooks/use-visibility"

interface TransactionDetailDrawerProps {
  transaction: Transaction | null
  onClose: () => void
}

function EntityLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      className="text-primary hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs capitalize"
    >
      {children}
    </Link>
  )
}

export function TransactionDetailDrawer({
  transaction,
  onClose,
}: TransactionDetailDrawerProps) {
  const { visible } = useVisibility()
  const mask = (v: string) => (visible ? v : `${naira} ••••••`)

  const items: { label: string; value: ReactNode }[] = transaction
    ? [
        { label: "Description", value: transaction.description },
        {
          label: "Original Narration",
          value: transaction.original_description || "—",
        },
        {
          label: "Account",
          value: transaction.account_id ? (
            <EntityLink href={`/accounts/${transaction.account_id}`}>
              {transaction.account_name || transaction.account_id}
            </EntityLink>
          ) : (
            transaction.account_name || "—"
          ),
        },
        {
          label: "Classification",
          value: isSelfTransfer(transaction)
            ? "Self-Transfer (Internal)"
            : transaction.type,
        },
        {
          label: "Category",
          value: transaction.category_id ? (
            <EntityLink href={`/categories/${transaction.category_id}`}>
              {transaction.category_name || "Category"}
            </EntityLink>
          ) : (
            transaction.category_name || "Uncategorized"
          ),
        },
        {
          label: "Subcategory",
          value:
            transaction.subcategory_name && transaction.category_id ? (
              <EntityLink href={`/categories/${transaction.category_id}`}>
                {transaction.subcategory_name}
              </EntityLink>
            ) : (
              transaction.subcategory_name || "—"
            ),
        },
        {
          label: "Counterparty",
          value: transaction.counterparty_name ? (
            <EntityLink
              href={`/counterparties/${encodeURIComponent(
                transaction.counterparty_id || transaction.counterparty_name
              )}`}
            >
              {transaction.counterparty_name}
            </EntityLink>
          ) : (
            "—"
          ),
        },
        {
          label: "Counterparty Identifier",
          value: transaction.counterparty_account_id ? (
            <span className="font-mono text-xs">
              {transaction.counterparty_account_id}
            </span>
          ) : (
            "—"
          ),
        },
        {
          label: "Bank",
          value: transaction.bank_name ? (
            <EntityLink
              href={`/banks/${encodeURIComponent(
                transaction.bank_id || transaction.bank_name
              )}`}
            >
              {transaction.bank_name}
            </EntityLink>
          ) : (
            "—"
          ),
        },
        {
          label: "Provider / Biller",
          value: transaction.provider_name ? (
            <EntityLink
              href={`/providers/${encodeURIComponent(
                transaction.provider_id || transaction.provider_name
              )}`}
            >
              {transaction.provider_name}
            </EntityLink>
          ) : (
            "—"
          ),
        },
        {
          label: "Running Balance",
          value:
            transaction.balance !== null && transaction.balance !== undefined
              ? mask(formatCurrency(transaction.balance))
              : "—",
        },
        {
          label: "Reference / External ID",
          value: transaction.external_id || transaction.fingerprint || "—",
        },
        { label: "Notes", value: transaction.notes || "—" },
      ]
    : []

  return (
    <AnimatePresence>
      {transaction && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/25"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-card border-l border-border shadow-xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Transaction Details
                </h2>
                <p className="text-xs text-tertiary-foreground">
                  Read-only ledger audit
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close transaction details"
                className="p-2 rounded-lg text-muted-foreground hover:bg-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
              <div className="rounded-xl bg-muted p-4 border border-border">
                <div className="text-xs text-muted-foreground">Amount</div>
                <div
                  className={`mt-1 text-2xl font-semibold tabular-nums ${
                    isSelfTransfer(transaction)
                      ? "text-muted-foreground"
                      : transaction.type === "EXPENSE"
                      ? "text-expense"
                      : "text-income"
                  }`}
                >
                  {mask(
                    `${
                      transaction.type === "EXPENSE"
                        ? "-"
                        : isSelfTransfer(transaction)
                        ? ""
                        : "+"
                    }${formatCurrency(transaction.amount)}`
                  )}
                </div>
                <div className="mt-1 text-xs text-tertiary-foreground">
                  {formatDateTime(transaction.transaction_date)}
                </div>
              </div>

              <dl className="divide-y divide-border border border-border rounded-xl">
                {items.map((item) => (
                  <div
                    key={item.label}
                    className="px-4 py-3 flex items-start justify-between gap-4"
                  >
                    <dt className="text-xs text-muted-foreground shrink-0">
                      {item.label}
                    </dt>
                    <dd className="text-right font-medium text-foreground break-words">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}