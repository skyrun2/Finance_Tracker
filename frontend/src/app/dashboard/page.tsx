import type { Metadata } from "next"
import { DashboardView } from "@/features/dashboard"

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Monitor your personal financial overview, account balances, income vs. expense trends, and recent activity.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function DashboardPage() {
  return <DashboardView />
}