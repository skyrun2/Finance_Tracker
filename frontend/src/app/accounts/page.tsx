import type { Metadata } from "next"
import { AccountsView } from "@/features/accounts"

export const metadata: Metadata = {
  title: "Accounts",
  description:
    "Manage your connected financial accounts, institutions, and account balances in Ledger.",
  alternates: {
    canonical: "/accounts",
  },
}

export default function AccountsPage() {
  return <AccountsView />
}