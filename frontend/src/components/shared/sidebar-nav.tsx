"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import {
  LayoutDashboard,
  Landmark,
  Tags,
  Users,
  ArrowLeftRight,
  Upload,
  PiggyBank,
  Building2,
  Cpu,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react"
import { IS_DEMO_MODE } from "@/lib/demo-mode"
import { cn } from "@/utils/cn"
import { useVisibility } from "@/hooks/use-visibility"

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/counterparties", label: "Counterparties", icon: Users },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/imports", label: "Imports", icon: Upload },
]

const MODULE_NAV = [
  { href: "/savings", label: "Savings", icon: PiggyBank },
  { href: "/banks", label: "Banks", icon: Building2 },
  { href: "/providers", label: "Providers", icon: Cpu },
]

export function SidebarNav() {
  const pathname = usePathname()
  const { visible, toggle } = useVisibility()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"))
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
  }

  const isActive = (href: string) =>
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    (href === "/dashboard" &&
      (pathname.startsWith("/income-expenses") || pathname.startsWith("/accounts")))

  const renderLinks = (items: typeof PRIMARY_NAV) =>
    items.map(({ href, label, icon: Icon }) => {
      const active = isActive(href)
      return (
        <Link
          key={href}
          href={href}
          onClick={() => setMobileOpen(false)}
          className={cn(
            "relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            active
              ? "text-primary"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          {active && (
            <motion.span
              layoutId="sidebar-active-pill"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="absolute inset-0 rounded-lg bg-accent border border-border"
            />
          )}
          <Icon className="h-4 w-4 relative z-10 shrink-0" />
          <span className="relative z-10 truncate">{label}</span>
        </Link>
      )
    })

  const navContent = (
    <div className="flex flex-col h-full bg-sidebar border-r border-border">
      <div className="px-5 py-5 border-b border-border flex items-center justify-between">
        <div>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            Ledger
          </span>
          <div className="flex items-center gap-2">
            <p className="text-xs text-tertiary-foreground">Personal Finance</p>
            {IS_DEMO_MODE && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-caption font-semibold text-primary border border-primary/30">
                DEMO
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggle}
            className="p-2 rounded-lg text-muted-foreground hover:bg-accent transition-colors"
            title={visible ? "Mask amounts" : "Show amounts"}
          >
            {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg text-muted-foreground hover:bg-accent transition-colors"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
        <div className="space-y-1">{renderLinks(PRIMARY_NAV)}</div>
        <div className="space-y-1">
          <div className="px-3 pb-1 text-caption font-medium uppercase tracking-wider text-tertiary-foreground">
            Ecosystem
          </div>
          {renderLinks(MODULE_NAV)}
        </div>
      </nav>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-sidebar border-b border-border">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground">Ledger</span>
          {IS_DEMO_MODE && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-caption font-semibold text-primary border border-primary/30">
              DEMO
            </span>
          )}
        </div>
        <span className="font-semibold text-foreground">Ledger</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggle}
            className="p-2 rounded-lg text-muted-foreground hover:bg-accent"
          >
            {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="p-2 rounded-lg text-muted-foreground hover:bg-accent"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/30"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-64"
            >
              {navContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}