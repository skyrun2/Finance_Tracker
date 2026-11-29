"use client"

import Link from "next/link"
import { ArrowRight, Landmark, Upload, X } from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import { Button } from "@/components/ui/button"

export type SetupRequirement = "account" | "transactions"

interface SetupGatePromptProps {
  requirement: SetupRequirement
  isOpen: boolean
  onClose?: () => void
  variant?: "banner" | "modal" | "page"
  actionSlot?: React.ReactNode
}

const REQUIREMENT_COPY: Record<
  SetupRequirement,
  {
    badge: string
    title: string
    description: string
    ctaLabel: string
    href: string
    icon: React.ElementType
  }
> = {
  account: {
    badge: "Account Setup Required",
    title: "Add an account to get started",
    description:
      "You don’t have any accounts registered yet. Create an account first so your balances, statements, and cashflow insights have a home.",
    ctaLabel: "Go to Accounts",
    href: "/accounts",
    icon: Landmark,
  },
  transactions: {
    badge: "No Transactions Recorded",
    title: "Import your first statement",
    description:
      "Your account is ready, but no transactions have been recorded yet. Upload a bank statement to populate your ledger and analytics.",
    ctaLabel: "Import Transactions",
    href: "/imports",
    icon: Upload,
  },
}

export function SetupGatePrompt({
  requirement,
  isOpen,
  onClose,
  variant = "modal",
  actionSlot,
}: SetupGatePromptProps) {
  const copy = REQUIREMENT_COPY[requirement]
  const Icon = copy.icon

  if (variant === "page") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-2xs"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary border border-border">
          <Icon className="h-6 w-6" />
        </div>
        <span className="inline-block rounded-full bg-accent px-3 py-1 text-caption font-medium text-primary mb-3">
          {copy.badge}
        </span>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.title}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {copy.description}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          {actionSlot ?? (
            <Link
              href={copy.href}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-2xs transition-colors hover:bg-[var(--accent-primary-hover)]"
            >
              {copy.ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </motion.div>
    )
  }

  if (variant === "banner") {
    if (!isOpen) return null
    return (
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="rounded-xl border border-primary/30 bg-accent/70 p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-card border border-border text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-caption font-semibold uppercase tracking-wider text-primary">
                {copy.badge}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              {copy.title}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground max-w-2xl">
              {copy.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {actionSlot ?? (
            <Link
              href={copy.href}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-[var(--accent-primary-hover)]"
            >
              {copy.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </motion.div>
    )
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="setup-gate-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
          >
            {onClose && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onClose}
                className="absolute right-3 top-3 text-muted-foreground"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </Button>
            )}

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary border border-border">
              <Icon className="h-6 w-6" />
            </div>

            <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-caption font-medium text-primary mb-2">
              {copy.badge}
            </span>

            <h2
              id="setup-gate-title"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              {copy.title}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {copy.description}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {onClose && (
                <Button variant="outline" onClick={onClose}>
                  Dismiss
                </Button>
              )}
              {actionSlot ?? (
                <Link
                  href={copy.href}
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-[var(--accent-primary-hover)]"
                >
                  {copy.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}