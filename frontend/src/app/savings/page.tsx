"use client"

import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function SavingsComingSoonPage() {
  return (
    <ComingSoonPage
      theme="savings"
      heading="Your savings vault is on its way."
      description="We’re building a dedicated space to track your savings, vaults and targets, without distorting your everyday income and expense figures."
      secondaryText="The savings overview is currently under development. Stay tuned."
    />
  )
}