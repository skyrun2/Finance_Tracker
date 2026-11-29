"use client"

import { FlaskConical } from "lucide-react"
import { IS_DEMO_MODE } from "@/lib/demo-mode"

export function DemoModeBanner() {
  if (!IS_DEMO_MODE) return null

  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-accent/80 px-4 py-2.5 text-xs text-foreground"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
          <FlaskConical className="h-3.5 w-3.5" />
        </span>
        <p className="leading-relaxed">
          <span className="font-semibold text-primary">Demo Mode Active</span>
          <span className="mx-1.5 text-muted-foreground">•</span>
          <span className="text-muted-foreground">
            Exploring preloaded sample data. Changes are temporary and reset when
            you refresh the page.
          </span>
        </p>
      </div>
      <span className="rounded-full bg-card px-2.5 py-0.5 text-caption font-medium text-primary border border-border">
        Sample Workspace
      </span>
    </div>
  )
}