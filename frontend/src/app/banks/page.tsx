import type { Metadata } from "next"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export const metadata: Metadata = {
  title: "Banks",
  description:
    "Connected banking overview and institutional activity in Ledger — coming soon.",
  alternates: {
    canonical: "/banks",
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function BanksComingSoonPage() {
  return (
    <ComingSoonPage
      theme="banks"
      heading="Your banking overview is coming."
      description="We’re building a dedicated space to help you explore your connected banks, understand your banking activity and manage your financial data more effectively."
      secondaryText="Your banking overview is currently under development. Stay tuned."
    />
  )
}