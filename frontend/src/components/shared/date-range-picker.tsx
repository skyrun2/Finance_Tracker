"use client"

import { useEffect, useId, useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { Calendar, X } from "lucide-react"
import { cn } from "@/lib/utils"

export type DatePreset = "7D" | "30D" | "3M" | "6M" | "1Y" | "ALL" | "CUSTOM"

export interface DateRangeValue {
  preset: DatePreset
  startDate: string
  endDate: string
}

interface DateRangePickerProps {
  value: DateRangeValue
  onChange: (next: DateRangeValue) => void
  /** ISO date (YYYY-MM-DD) of the latest transaction. Presets are calculated backwards from it. */
  anchorDate?: string | null
  layoutGroupId?: string
}

const PRESETS: { id: DatePreset; label: string }[] = [
  { id: "7D", label: "7 Days" },
  { id: "30D", label: "30 Days" },
  { id: "3M", label: "3 Months" },
  { id: "6M", label: "6 Months" },
  { id: "1Y", label: "1 Year" },
  { id: "ALL", label: "All Time" },
  { id: "CUSTOM", label: "Custom" },
]

function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function fromIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

function subtractMonthsInclusive(anchor: Date, months: number): Date {
  const first = new Date(anchor.getFullYear(), anchor.getMonth() - months, 1)
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  first.setDate(Math.min(anchor.getDate(), lastDay))
  first.setDate(first.getDate() + 1)
  return first
}

export function computePresetRange(
  preset: Exclude<DatePreset, "CUSTOM">,
  anchorDate?: string | null
): { startDate: string; endDate: string } {
  if (preset === "ALL") return { startDate: "", endDate: "" }
  const end = anchorDate ? fromIsoDate(anchorDate) : new Date()
  const start = new Date(end)
  if (preset === "7D") start.setDate(end.getDate() - 6)
  if (preset === "30D") start.setDate(end.getDate() - 29)
  if (preset === "3M") return { startDate: toIsoDate(subtractMonthsInclusive(end, 3)), endDate: toIsoDate(end) }
  if (preset === "6M") return { startDate: toIsoDate(subtractMonthsInclusive(end, 6)), endDate: toIsoDate(end) }
  if (preset === "1Y") return { startDate: toIsoDate(subtractMonthsInclusive(end, 12)), endDate: toIsoDate(end) }
  return { startDate: toIsoDate(start), endDate: toIsoDate(end) }
}

/** False only for a custom range that is missing a date. Callers should not fetch while this is false. */
export function isRangeComplete(value: DateRangeValue): boolean {
  if (value.preset !== "CUSTOM") return true
  return Boolean(value.startDate && value.endDate)
}

function formatLong(iso: string): string {
  return fromIsoDate(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

function inclusiveDays(startIso: string, endIso: string): number {
  const ms = fromIsoDate(endIso).getTime() - fromIsoDate(startIso).getTime()
  return Math.round(ms / 86400000) + 1
}

interface DateFieldProps {
  id: string
  label: string
  value: string
  onChange: (next: string) => void
}

function DateField({ id, label, value, onChange }: DateFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-xs font-medium text-[var(--text-secondary)]">
        {label}
      </label>
      <div className="relative flex items-center">
        <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-tertiary)]" />
        <input
          id={id}
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-1.5 pl-8 pr-8 text-xs text-[var(--text-primary)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={`Clear ${label.toLowerCase()}`}
            className="absolute right-1.5 rounded-md p-1 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  )
}

export function DateRangePicker({
  value,
  onChange,
  anchorDate,
  layoutGroupId = "date-preset-pill",
}: DateRangePickerProps) {
  const reduce = useReducedMotion()
  const startId = useId()
  const endId = useId()
  const [customOpen, setCustomOpen] = useState(value.preset === "CUSTOM")

  useEffect(() => {
    if (value.preset === "CUSTOM" || value.preset === "ALL") return
    const next = computePresetRange(value.preset, anchorDate)
    if (next.startDate !== value.startDate || next.endDate !== value.endDate) {
      onChange({ preset: value.preset, ...next })
    }
  }, [anchorDate, value.preset, value.startDate, value.endDate, onChange])

  const selectPreset = (preset: DatePreset) => {
    if (preset === "CUSTOM") {
      setCustomOpen((o) => !o)
      onChange({ ...value, preset: "CUSTOM" })
      return
    }
    setCustomOpen(false)
    const { startDate, endDate } = computePresetRange(preset, anchorDate)
    onChange({ preset, startDate, endDate })
  }

  const changeStart = (next: string) => {
    const end = next && value.endDate && next > value.endDate ? next : value.endDate
    onChange({ preset: "CUSTOM", startDate: next, endDate: end })
  }

  const changeEnd = (next: string) => {
    const start = next && value.startDate && next < value.startDate ? next : value.startDate
    onChange({ preset: "CUSTOM", startDate: start, endDate: next })
  }

  const complete = Boolean(value.startDate && value.endDate)
  const missingMessage = !value.startDate && !value.endDate
    ? "Select a start date and an end date to apply a custom range."
    : !value.startDate
    ? "Select a start date to complete the range."
    : !value.endDate
    ? "Select an end date to complete the range."
    : ""

  return (
    <div className="space-y-2">
      <div
        role="group"
        aria-label="Date range"
        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1"
      >
        {PRESETS.map((p) => {
          const active = value.preset === p.id
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectPreset(p.id)}
              className={cn(
                "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]",
                active
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutGroupId}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 400, damping: 32 }
                  }
                  className="absolute inset-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-2xs"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {p.id === "CUSTOM" && <Calendar className="h-3.5 w-3.5" />}
                {p.label}
              </span>
            </button>
          )
        })}
      </div>

      <AnimatePresence initial={false}>
        {customOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <DateField id={startId} label="Start Date" value={value.startDate} onChange={changeStart} />
                <DateField id={endId} label="End Date" value={value.endDate} onChange={changeEnd} />
              </div>

              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--border-hairline)] pt-3 text-xs"
              >
                {complete ? (
                  <>
                    <span className="font-medium text-[var(--text-primary)]">
                      {formatLong(value.startDate)} – {formatLong(value.endDate)}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {inclusiveDays(value.startDate, value.endDate)} day
                      {inclusiveDays(value.startDate, value.endDate) === 1 ? "" : "s"} · start and end dates included
                    </span>
                  </>
                ) : (
                  <span className="text-[var(--text-secondary)]">{missingMessage}</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}