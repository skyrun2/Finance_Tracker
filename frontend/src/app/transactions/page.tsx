import type { Metadata } from "next"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { TransactionsView } from "@/features/transactions"

export const metadata: Metadata = {
  title: "Transactions",
  description:
    "Search, filter, and inspect every recorded financial transaction across accounts, categories, and counterparties.",
  alternates: {
    canonical: "/transactions",
  },
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <TransactionsView />
    </Suspense>
  )
}