import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { TransactionsView } from "@/features/transactions"

export default function TransactionsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <TransactionsView />
    </Suspense>
  )
}