"use client"

import { useEffect, useRef, useState } from "react"
import { Calendar, Search, X } from "lucide-react"
import { formatDate } from "@/lib/constants"

interface TransactionsSearchBarProps {
  search: string
  onSearchChange: (next: string) => void
  startDate: string
  endDate: string
  onDateRangeChange: (startDate: string, endDate: string) => void
  isFetching?: boolean
}

export function TransactionsSearchBar({
  search,
  onSearchChange,
  startDate,
  endDate,
  onDateRangeChange,
  isFetching,
}: TransactionsSearchBarProps) {
  const [input, setInput] = useState(search)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [draftStart, setDraftStart] = useState(startDate)
  const [draftEnd, setDraftEnd] = useState(endDate)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setInput(search)
  }, [search])

  useEffect(() => {
    setDraftStart(startDate)
    setDraftEnd(endDate)
  }, [startDate, endDate])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (input !== search) {
        onSearchChange(input)
      }
    }, 220)
    return () => window.clearTimeout(timer)
  }, [input, search, onSearchChange])

  useEffect(() => {
    if (!pickerOpen) return
    function handleOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPickerOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [pickerOpen])

  const hasRange = Boolean(startDate || endDate)
  const dateDisplay =
    startDate && endDate
      ? `${formatDate(startDate)} – ${formatDate(endDate)}`
      : startDate
      ? `From ${formatDate(startDate)}`
      : endDate
      ? `Until ${formatDate(endDate)}`
      : "All dates"

  function applyDraftDates(nextStart: string, nextEnd: string) {
    let s = nextStart
    let e = nextEnd
    if (s && e && s > e) {
      ;[s, e] = [e, s]
    }
    setDraftStart(s)
    setDraftEnd(e)
    onDateRangeChange(s, e)
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      {/* 1. Unified Search Input */}
      <div className="relative flex-1">
        <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search transactions, banks, counterparties, categories..."
          aria-label="Search transactions"
          className="w-full h-10 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/15"
        />
        {isFetching && !input && (
          <span
            aria-label="Loading results"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent animate-spin"
          />
        )}
        {input && (
          <button
            type="button"
            onClick={() => {
              setInput("")
              onSearchChange("")
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-tertiary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* 2. Compact Date Range Selector */}
      <div className="relative shrink-0" ref={popoverRef}>
        <div className="inline-flex w-full sm:w-auto items-center rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden">
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            aria-expanded={pickerOpen}
            className="flex-1 sm:flex-initial h-10 inline-flex items-center gap-2 px-3.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Calendar className="h-3.5 w-3.5 text-[var(--text-tertiary)] shrink-0" />
            <span className={hasRange ? "text-[var(--text-primary)]" : ""}>
              {dateDisplay}
            </span>
          </button>

          {hasRange && (
            <button
              type="button"
              onClick={() => {
                setDraftStart("")
                setDraftEnd("")
                onDateRangeChange("", "")
                setPickerOpen(false)
              }}
              aria-label="Clear date range"
              className="h-10 px-2.5 border-l border-[var(--border-hairline)] text-[var(--text-tertiary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {pickerOpen && (
          <div className="absolute right-0 mt-2 z-30 w-72 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] p-4 shadow-lg space-y-3">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Filter by Date Range
            </div>

            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="txn-start-date"
                  className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1"
                >
                  Start date
                </label>
                <input
                  id="txn-start-date"
                  type="date"
                  value={draftStart}
                  max={draftEnd || undefined}
                  onChange={(e) => applyDraftDates(e.target.value, draftEnd)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="txn-end-date"
                  className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1"
                >
                  End date
                </label>
                <input
                  id="txn-end-date"
                  type="date"
                  value={draftEnd}
                  min={draftStart || undefined}
                  onChange={(e) => applyDraftDates(draftStart, e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => {
                  setDraftStart("")
                  setDraftEnd("")
                  onDateRangeChange("", "")
                  setPickerOpen(false)
                }}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded-lg bg-[var(--accent-primary)] px-3 py-1 text-xs font-medium text-white hover:opacity-90"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}