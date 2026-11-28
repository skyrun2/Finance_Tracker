export const ACCOUNT_TYPES = [
  { value: "CHECKING", label: "Checking Account" },
  { value: "SAVINGS", label: "Savings" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "INVESTMENT", label: "Investment" },
] as const

export const CATEGORY_TYPES = [
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expense" },
] as const

export const TRANSACTION_TYPES = [
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expense" },
  { value: "SAVINGS", label: "Savings" },
  { value: "TRANSFER", label: "Transfer" },
] as const

export const COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899",
  "#64748b", "#78716c", "#f43f5e", "#a855f7",
] as const

export const naira = "\u20A6"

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