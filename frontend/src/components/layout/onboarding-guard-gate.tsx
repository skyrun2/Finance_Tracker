"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { SetupGatePrompt } from "@/components/shared/setup-gate-prompt"
import { useOnboardingGuard } from "@/hooks/use-onboarding-guard"

const EXEMPT_PREFIXES = ["/savings", "/banks", "/providers"]

function isExemptPath(pathname: string): boolean {
  return EXEMPT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

function isAccountsPath(pathname: string): boolean {
  return pathname === "/accounts" || pathname.startsWith("/accounts/")
}

function isImportsPath(pathname: string): boolean {
  return pathname === "/imports" || pathname.startsWith("/imports/")
}

export function OnboardingGuardGate() {
  const pathname = usePathname()
  const { isLoading, requirement } = useOnboardingGuard()
  const [dismissedKey, setDismissedKey] = useState<string | null>(null)

  const currentGateKey = requirement ? `${pathname}:${requirement}` : null

  useEffect(() => {
    if (!requirement) {
      setDismissedKey(null)
    }
  }, [requirement])

  if (isLoading || !requirement) return null
  if (isExemptPath(pathname)) return null
  if (requirement === "account" && isAccountsPath(pathname)) return null
  if (requirement === "transactions" && isImportsPath(pathname)) return null

  const isDismissed = currentGateKey !== null && dismissedKey === currentGateKey

  return (
    <SetupGatePrompt
      requirement={requirement}
      isOpen={!isDismissed}
      variant="modal"
      onClose={() => setDismissedKey(currentGateKey)}
    />
  )
}