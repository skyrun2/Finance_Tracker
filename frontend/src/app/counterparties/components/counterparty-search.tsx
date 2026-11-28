"use client"

import { useEffect, useState } from "react"
import { Search, X } from "lucide-react"

interface CounterpartySearchProps {
  value: string
  onDebouncedChange: (next: string) => void
  totalMatches?: number
}

export function CounterpartySearch({
  value,
  onDebouncedChange,
  totalMatches,
}: CounterpartySearchProps) {
  const [input, setInput] = useState(value)

  useEffect(() => {
    setInput(value)
  }, [value])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (input !== value) {
        onDebouncedChange(input)
      }
    }, 220)
    return () => window.clearTimeout(timer)
  }, [input, value, onDebouncedChange])

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="relative w-full max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search by counterparty name or account identifier..."
          className="w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] pl-9 pr-9 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] transition-colors focus:outline-none focus:border-[var(--accent-primary)]"
        />
        {input && (
          <button
            type="button"
            onClick={() => {
              setInput("")
              onDebouncedChange("")
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-tertiary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {totalMatches !== undefined && (
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {totalMatches.toLocaleString()} matching counterpart
          {totalMatches === 1 ? "y" : "ies"}
        </span>
      )}
    </div>
  )
}