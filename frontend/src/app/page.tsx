import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Ledger — Personal Finance & Statement Analytics",
  description:
    "View your personal financial overview, account balances, income vs. expense trends, and recent transactions in Ledger.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Ledger — Personal Finance & Statement Analytics",
    description:
      "View your personal financial overview, account balances, income vs. expense trends, and recent transactions in Ledger.",
    url: "/",
  },
}

export { default } from "./dashboard/page"
