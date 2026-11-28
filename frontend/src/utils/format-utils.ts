import { naira } from "@/constants/app-constants"

export function formatCurrency(value: number | string | null | undefined): string {
  const num = Number(value ?? 0)
  const safe = Number.isFinite(num) ? num : 0
  const abs = Math.abs(safe)
  const formatted = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs)
  return `${safe < 0 ? "-" : ""}${naira}${formatted}`
}

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

export function formatDate(date: string | null | undefined): string {
  if (!date) return "—"
  const normalized = date.includes("T") ? date : `${date}T00:00:00`
  const d = new Date(normalized)
  if (Number.isNaN(d.getTime())) return date
  const day = String(d.getDate()).padStart(2, "0")
  const month = SHORT_MONTHS[d.getMonth()]
  const year = d.getFullYear()
  return `${day} ${month} ${year}`
}

export function formatDateTime(date: string | null | undefined): string {
  if (!date) return "—"
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return date
  const datePart = formatDate(date)
  const timePart = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })
  return `${datePart}, ${timePart}`
}