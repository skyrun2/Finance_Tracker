import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { OnboardingGuardGate } from "@/components/layout/onboarding-guard-gate"
import { Providers } from "@/components/layout/app-providers"
import { DemoModeBanner } from "@/components/shared/demo-mode-banner"
import { SidebarNav } from "@/components/shared/sidebar-nav"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Ledger — Personal Finance & Statement Analytics",
    template: "%s | Ledger",
  },
  description:
    "Track personal finances, categorize transactions, analyze spending trends, and reconcile bank statements in one place.",
  openGraph: {
    type: "website",
    siteName: "Ledger",
    title: "Ledger — Personal Finance & Statement Analytics",
    description:
      "Track personal finances, categorize transactions, analyze spending trends, and reconcile bank statements in one place.",
  },
  twitter: {
    card: "summary",
    title: "Ledger — Personal Finance & Statement Analytics",
    description:
      "Track personal finances, categorize transactions, analyze spending trends, and reconcile bank statements in one place.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className={`${inter.className} min-h-full`}>
        <Providers>
          <div className="min-h-screen flex flex-col lg:flex-row">
            <SidebarNav />
            <main className="flex-1 px-4 py-6 sm:px-8 max-w-7xl w-full mx-auto">
              <DemoModeBanner />
              {children}
            </main>
            <OnboardingGuardGate />
          </div>
        </Providers>
      </body>
    </html>
  )
}
