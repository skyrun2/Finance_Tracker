import type { Metadata } from "next"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export const metadata: Metadata = {
  title: "Providers",
  description:
    "Financial service providers overview and transaction processing insights in Ledger — coming soon.",
  alternates: {
    canonical: "/providers",
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function ProvidersComingSoonPage() {
  return (
    <ComingSoonPage
      theme="providers"
      heading="Your providers, all in one place."
      description="We’re working on a dedicated space to help you explore your financial service providers, understand their activity and gain better insight into how your transactions are processed."
      secondaryText="The provider overview is currently under development. Stay tuned."
    />
  )
}