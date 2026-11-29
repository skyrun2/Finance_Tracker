"use client"

import Link from "next/link"
import { ArrowLeft, FlaskConical, Lock } from "lucide-react"
import { motion, AnimatePresence } from "motion/react"

interface DemoImportBlockedModalProps {
  isOpen: boolean
}

export function DemoImportBlockedModal({
  isOpen,
}: DemoImportBlockedModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-import-blocked-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary border border-border">
              <Lock className="h-6 w-6" />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-caption font-medium text-primary mb-2">
              <FlaskConical className="h-3 w-3" />
              Demo Mode Active
            </span>

            <h2
              id="demo-import-blocked-title"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Statement imports are disabled in Demo Mode
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The demo workspace is preloaded with sample bank statements and
              transactions. File uploads are locked while{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                NEXT_PUBLIC_DEMO_MODE
              </code>{" "}
              is enabled.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-[var(--accent-primary-hover)]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}