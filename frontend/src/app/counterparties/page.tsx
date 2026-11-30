import type { Metadata } from "next"
import { CounterpartiesView } from "@/features/counterparties"

export const metadata: Metadata = {
  title: "Counterparties",
  description:
    "Inspect merchants, recipients, and senders ranked by transaction volume and payment frequency.",
  alternates: {
    canonical: "/counterparties",
  },
}

export default function CounterpartiesPage() {
  return <CounterpartiesView />
}