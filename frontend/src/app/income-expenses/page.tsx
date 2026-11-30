import type { Metadata } from "next"
import { IncomeExpensesView } from "@/features/income-expenses"

export const metadata: Metadata = {
  title: "Income & Expenses",
  description:
    "Compare monthly income against expenses and drill down into cash-flow categories over time.",
  alternates: {
    canonical: "/income-expenses",
  },
}

export default function IncomeExpensesPage() {
  return <IncomeExpensesView />
}