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